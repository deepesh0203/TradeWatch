from flask import Flask, jsonify, request
import json
from flask_cors import CORS

from robo_advisor import recommend_orders  # Assuming the quick_recommender.py is in the same directory

app = Flask(__name__)
CORS(app)

@app.route('/recommend', methods=['POST'])
def recommend():
    try:
        # Extract data from the incoming JSON request
        data = request.get_json()

        # Extract client preferences, holdings, and balance from the JSON body
        client_prefs = data['client_prefs']
        holdings = data['holdings']
        instruments_price_list = data['instruments_price_list']
        balance = data.get('balance', 0.0)

        # Validate the structure of the data
        for instrument in instruments_price_list:
            if 'instrument' not in instrument:
                raise ValueError("Missing 'instrument' key in one of the price list items.")
            if 'bidPrice' not in instrument or 'askPrice' not in instrument:
                raise ValueError("Missing 'bidPrice' or 'askPrice' in one of the instruments.")

        # Call the recommend_orders function
        recommendations = recommend_orders(client_prefs, holdings, instruments_price_list, balance)
        
        return jsonify(recommendations)

    except KeyError as e:
        return jsonify({"error": f"Missing key: {str(e)}"}), 400
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": "Internal Server Error", "message": str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
