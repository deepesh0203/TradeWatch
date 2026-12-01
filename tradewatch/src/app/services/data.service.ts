import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { Order } from '../models/order';
import { Trade } from '../models/trade';
import { Client } from '../models/client';
import { map, tap } from 'rxjs/operators';
import { InvestmentPreferences } from '../models/investment-preferences.model';
import { OrderWithStatus } from '../models/order-with-status';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private readonly instrumentsUrl = './assets/prices.json';
  private readonly baseSpringUrl = 'http://localhost:3031/spring';
  private readonly flaskUrl = 'http://localhost:3031/flask';

  private readonly tradeOccurredSource = new Subject<void>();
  tradeOccurred$ = this.tradeOccurredSource.asObservable();

  private readonly watchlistChangedSource = new Subject<void>();
  watchlistChanged$ = this.watchlistChangedSource.asObservable();

  constructor(private readonly http: HttpClient) { }

  notifyTradeOccurred() {
    this.tradeOccurredSource.next();
  }

  notifyWatchlistChanged() {
    this.watchlistChangedSource.next();
  }

  getInstrumentsData(): Observable<any> {
    return this.http.get<any>(`${this.baseSpringUrl}/trades/prices`);
  }

  getPreferencesByClientId(clientId: string): Observable<InvestmentPreferences | null> {
    return this.http.get<InvestmentPreferences | null>(`${this.baseSpringUrl}/preferences/${clientId}`);
  }
getOrdersByClientId(clientId: string) {
  return this.http.get<OrderWithStatus[]>(`${this.baseSpringUrl}/orders/${clientId}`);
}

// Trades by clientId (holdings)
getTradesByClientId(clientId: string) {
  return this.http.get<any[]>(`${this.baseSpringUrl}/portfolio/holdings`, { params: { clientId } });
}

// Add trade
addTrade(trade: Trade): Observable<Trade> {
  return this.http.post<Trade>(`${this.baseSpringUrl}/trades/add`, trade)
    .pipe(tap(() => this.notifyTradeOccurred()));
}

// Profile stats
getProfileStats(clientId: string) {
  return this.http.get<any>(`${this.baseSpringUrl}/profile/stats/${clientId}`);
}

createPaypalPayment(amount: number) {
  return this.http.post(`${this.baseSpringUrl}/paypal/create-payment?amount=${amount}`, {});
}

// execute payment
executePaypalPayment(paymentId: string, PayerID: string, clientId: string) {
  return this.http.get(`${this.baseSpringUrl}/paypal/execute-payment`, {
    params: { paymentId, PayerID, clientId }
  });
}


  savePreference(pref: InvestmentPreferences): Observable<InvestmentPreferences> {
    return this.http.post<InvestmentPreferences>(`${this.baseSpringUrl}/preferences`, pref);
  }

  getRecommendations(requestData: any): Observable<any> {
    return this.http.post<any>(`${this.flaskUrl}/recommend`, requestData);
  }

  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.baseSpringUrl}/orders`);
  }

  getClientDataByEmail(email: string): Observable<any> {
    return this.http.get<Client[]>(`${this.baseSpringUrl}/clients?email=${email}`);
  }

  getUserDataByEmail(email: string): Observable<any> {
    const normalized = email ? encodeURIComponent(email.trim().toLowerCase()) : '';
    return this.http.get<any[]>(`${this.baseSpringUrl}/users?email=${normalized}`);
  }

  registerClient(registrationData: any): Observable<any> {
    return this.http.post<any>(`${this.baseSpringUrl}/register`, registrationData);
  }

  signIn(email: string, password: string): Observable<any> {
    const payload = { email: email ? email.trim().toLowerCase() : '', password };
    return this.http.post<any>(`${this.baseSpringUrl}/signin`, payload);
  }

  
  addOrder(order: Order): Observable<any> {
    return this.http.post<any>(`${this.baseSpringUrl}/trades/trade`, order).pipe(
      tap(() => this.notifyTradeOccurred())
    );
  }

  getTrades(): Observable<Trade[]> {
    return this.http.get<Trade[]>(`${this.baseSpringUrl}/trades`);
  }

  

  getInstrumentDescriptionById(instrumentId: string): Observable<string> {
    return this.http.get<any[]>('./assets/instruments.json').pipe(
      map((instruments: any[]) => {
        const instrument = instruments.find(inst => inst.instrumentId === instrumentId);
        return instrument ? instrument.instrumentDescription : '';
      })
    );
  }

  getPortfolioSummary(clientId: string) {
    return this.http.get<any>(`${this.baseSpringUrl}/portfolio/summary/${clientId}`);
  }

  getHoldings(clientId: string) {
    return this.http.get<any[]>(`${this.baseSpringUrl}/portfolio/holdings`, { params: { clientId } });
  }

  

  getClientActivities(clientId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseSpringUrl}/activity/${clientId}`);
  }

  getWatchlist(clientId: string) {
    return this.http.get<any[]>(`${this.baseSpringUrl}/trades/watchlist/${clientId}`);
  }

  addToWatchlist(clientId: string, instrumentId: string) {
    return this.http.post<{ message: string }>(`${this.baseSpringUrl}/trades/watchlist`, { clientId, instrumentId }).pipe(
      tap(() => this.notifyWatchlistChanged())
    );
  }

  

  removeFromWatchlist(clientId: string, instrumentId: string) {
    return this.http.delete<{ message: string }>(
      `${this.baseSpringUrl}/trades/watchlist/${clientId}/${instrumentId}`
    ).pipe(
      tap(() => this.notifyWatchlistChanged())
    );
  }
}
