# quick_recommender.py
import math
import pandas as pd
import numpy as np

# ---------- CONFIG / MAPPINGS ----------
RISK_BASE = {
    'CONSERVATIVE': 0.10,
    'BELOW AVERAGE': 0.25,
    'AVERAGE': 0.50,
    'ABOVE AVERAGE': 0.70,
    'AGGRESSIVE': 0.90
}

LENGTH_ADJ = {
    '0-5 years': -0.10,
    '5-7 years': 0.00,
    '7-10 years': 0.05,
    '10-15 years': 0.10
}

INCOME_BUFFER = {
    '0 - 20,000': 0.05, '20,001 - 40,000': 0.03,
    '40,001 - 60,000': 0.02, '60,001 - 80,000': 0.01,
    '80,001 - 100,000': 0.0, '100,001 - 150,000': 0.0, '150,000+': 0.0
}

# ---------- HELPERS ----------
def mid_price(row):
    return (row['bidPrice'] + row['askPrice']) / 2.0

def compute_target_equity_weight(prefs):
    base = RISK_BASE.get(prefs.get('riskTolerance', 'AVERAGE'), 0.5)
    length = LENGTH_ADJ.get(prefs.get('investmentLength', '5-7 years'), 0.0)
    income = INCOME_BUFFER.get(prefs.get('incomeCategory', '80,001 - 100,000'), 0.0)
    w = base + length - income
    return max(0.0, min(1.0, w))

def score_instruments(df):
    df = df.copy()
    df['mid'] = df.apply(mid_price, axis=1)
    df['spread_pct'] = (df['askPrice'] - df['bidPrice']) / df['mid'].replace(0, np.nan)
    df['liq_score'] = 1.0 / (1 + df['spread_pct'].abs())
    df['size_score'] = 1.0 / (1 + (df['instrument'].apply(lambda x: x.get('minQuantity', 1))))
    df['score'] = df['liq_score'] * 0.6 + df['size_score'] * 0.4
    return df.sort_values('score', ascending=False)

def dollars_to_quantities(df, dollar_targets):
    orders = {}
    for idx, row in df.iterrows():
        inst = row['instrument']
        mid = row['mid']
        inst_id = inst['instrumentId']
        min_q = inst.get('minQuantity', 1)
        max_q = inst.get('maxQuantity', 10**9)
        if mid <= 0:
            target_qty = 0
        else:
            raw_qty = dollar_targets.get(inst_id, 0.0) / mid
            qty = int(max_q if raw_qty > max_q else max(0, int(round(raw_qty / min_q)) * min_q))
        orders[inst_id] = qty
    return orders

# ---------- MAIN API ----------
def recommend_orders(client_prefs, holdings_dict, instruments_price_list, balance=0.0, net_worth=None):
    prices_df = pd.DataFrame(instruments_price_list)
    prices_df = score_instruments(prices_df)
    prices_df['mid'] = prices_df.apply(mid_price, axis=1)

   # compute holdings value (using bid price for sell calculation)
    holdings_value = 0.0
    for inst_id, qty in holdings_dict.items():
        row = prices_df[prices_df['instrument'].apply(lambda x: x['instrumentId'] == inst_id)]
        if not row.empty:
            holdings_value += qty * float(row.iloc[0]['bidPrice'])

    # portfolio total = holdings + balance
    if net_worth is None:
        net_worth = holdings_value + balance
    if net_worth <= 0:
        net_worth = 1.0  # avoid div by zero

    # target weights
    equity_w = compute_target_equity_weight(client_prefs)
    fixed_w = 1.0 - equity_w

    # choose instruments
    stocks_df = prices_df[prices_df['instrument'].apply(lambda x: x.get('categoryId') == 'STOCK')]
    gov_df = prices_df[prices_df['instrument'].apply(lambda x: x.get('categoryId') in ('GOVT', 'CD'))]

    # allocate target dollars
    dollar_targets = {}
    n_stocks = max(1, min(5, len(stocks_df)))
    top_stocks = stocks_df.head(n_stocks)
    if not top_stocks.empty:
        per_stock_dollar = (equity_w * net_worth) / len(top_stocks)
        for _, r in top_stocks.iterrows():
            dollar_targets[r['instrument']['instrumentId']] = per_stock_dollar
    n_gov = max(1, min(5, len(gov_df)))
    top_gov = gov_df.head(n_gov)
    if not top_gov.empty:
        per_gov = (fixed_w * net_worth) / len(top_gov)
        for _, r in top_gov.iterrows():
            dollar_targets[r['instrument']['instrumentId']] = per_gov

    # convert to target quantities
    target_q = dollars_to_quantities(prices_df, dollar_targets)

    # build orders with balance constraint
    orders = []
    cash_used = 0.0
    for inst_id, tgt_qty in target_q.items():
        current_qty = holdings_dict.get(inst_id, 0)
        diff = tgt_qty - current_qty
        if diff == 0:
            continue
        row = prices_df[prices_df['instrument'].apply(lambda x: x['instrumentId'] == inst_id)]
        if row.empty:
            continue
        mid = float(row.iloc[0]['mid'])
        inst = row.iloc[0]['instrument']
        min_q = inst.get('minQuantity', 1)

        if diff > 0:  # BUY
            cost = diff * mid
            if cash_used + cost > balance:
                affordable_qty = int((balance - cash_used) / mid)
                affordable_qty = (affordable_qty // min_q) * min_q
                if affordable_qty > 0:
                    orders.append({'instrumentId': inst_id, 'side': 'BUY', 'quantity': affordable_qty})
                    cash_used += affordable_qty * mid
            else:
                orders.append({'instrumentId': inst_id, 'side': 'BUY', 'quantity': diff})
                cash_used += cost
        else:  # SELL
            orders.append({'instrumentId': inst_id, 'side': 'SELL', 'quantity': abs(diff)})
            balance += abs(diff) * mid  # selling frees cash

    return {
        'net_worth': net_worth,
        'holdings_value': holdings_value,
        'balance': balance,
        'equity_weight': equity_w,
        'fixed_weight': fixed_w,
        'dollar_targets': dollar_targets,
        'target_quantities': target_q,
        'orders': orders
    }

# ---------- USAGE EXAMPLE ----------
if __name__ == '__main__':
    prefs = {
        'riskTolerance': 'AVERAGE',
        'investmentLength': '7-10 years',
        'incomeCategory': '40,001 - 60,000',
        'investmentPurpose': 'Retirement'
    }
    holdings = {'N123456': 10, 'T67878': 200}
    import json
    with open('prices.json') as f:
        instruments_price_list = json.load(f)

    out = recommend_orders(prefs, holdings, instruments_price_list, balance=10000.0)
    print('NET WORTH', out['net_worth'])
    print('BALANCE', out['balance'])
    print('PROPOSED ORDERS:')
    for o in out['orders']:
        print(o)
