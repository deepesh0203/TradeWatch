// services/springService.js
const axios = require("axios");
const SPRING_BASE_URL = process.env.SPRING_BASE_URL || "http://localhost:8080/api";
const springController = require("../controllers/springController"); 

const tryFallbackPost = async (primaryUrl, fallbackUrl, payload, opts = {}) => {
  try {
    return (await axios.post(primaryUrl, payload, opts)).data;
  } catch (err) {
    if (err.response && err.response.status === 404 && fallbackUrl) {
      return (await axios.post(fallbackUrl, payload, opts)).data;
    }
    throw handleError(err); // use consistent handler
  }
};

function handleError(err) {
  if (err.response) {
    // Log everything we got back from Spring
    console.error("📌 RAW Spring error response:", {
      status: err.response.status,
      headers: err.response.headers,
      data: err.response.data
    });

    return {
      status: err.response.status,
      message:
        typeof err.response.data === "string"
          ? err.response.data
          : err.response.data?.error ||
            err.response.data?.message ||
            err.response.statusText ||
            "Spring Boot error"
    };
  }

  // Log Axios/network errors
  console.error("📌 RAW non-response error from Axios:", err);

  return {
    status: 500,
    message: err.message || "Unknown server error"
  };
}



const springService = {
  // Users / Auth
  getUsersByEmail: async (email) => {
    try { return (await axios.get(`${SPRING_BASE_URL}/users`, { params: { email } })).data; }
    catch (err) { throw handleError(err); }
  },
  registerClient: async (data) => {
    try { return (await axios.post(`${SPRING_BASE_URL}/register`, data)).data; }
    catch (err) { throw handleError(err); }
  },
  updateUserBalance: async (clientId, amount) => {
    try { return (await axios.patch(`${SPRING_BASE_URL}/users/${clientId}/balance`, { amount })).data; }
    catch (err) { throw handleError(err); }
  },
  signIn: async (email, password) => {
    try { return (await axios.post(`${SPRING_BASE_URL}/signin`, { email, password })).data; }
    catch (err) { throw handleError(err); }
  },
  logout: async (clientId) => {
    try { return (await axios.post(`${SPRING_BASE_URL}/logout`, { clientId })).data; }
    catch (err) { throw handleError(err); }
  },

  // Preferences
  getPreferences: async (clientId) => {
    try { return (await axios.get(`${SPRING_BASE_URL}/preferences/${clientId}`)).data; }
    catch (err) { throw handleError(err); }
  },
  savePreference: async (pref) => {
    try { return (await axios.post(`${SPRING_BASE_URL}/preferences`, pref)).data; }
    catch (err) { throw handleError(err); }
  },

  // Trades / Prices
  getPrices: async () => {
    try { return (await axios.get(`${SPRING_BASE_URL}/trades/prices`)).data; }
    catch (err) { throw handleError(err); }
  },
  executeTrade: async (order) => {
    try { return await tryFallbackPost(`${SPRING_BASE_URL}/trades/trade`, `${SPRING_BASE_URL}/trade`, order); }
    catch (err) { throw handleError(err); }
  },

  // Watchlist
  addToWatchlist: async (clientId, instrumentId) => {
    try { return (await axios.post(`${SPRING_BASE_URL}/trades/watchlist`, { clientId, instrumentId })).data; }
    catch (err) { throw handleError(err); }
  },
  getWatchlist: async (clientId) => {
    try { return (await axios.get(`${SPRING_BASE_URL}/trades/watchlist/${clientId}`)).data; }
    catch (err) { throw handleError(err); }
  },
  removeFromWatchlist: async (clientId, instrumentId) => {
    try { return (await axios.delete(`${SPRING_BASE_URL}/trades/watchlist/${clientId}/${instrumentId}`)).data; }
    catch (err) { throw handleError(err); }
  },

  // Orders / Holdings
  getOrders: async () => {
    try { return (await axios.get(`${SPRING_BASE_URL}/orders`)).data; }
    catch (err) { throw handleError(err); }
  },
  getOrdersByClientId: async (clientId) => {
    try { return (await axios.get(`${SPRING_BASE_URL}/history/orders/${clientId}`)).data; }
    catch (err) { throw handleError(err); }
  },
  getHoldingsByQuery: async (clientId) => {
    try { return (await axios.get(`${SPRING_BASE_URL}/portfolio/holdings/${clientId}`)).data; }
    catch (err) { throw handleError(err); }
  },
  getTrades: async () => {
    try { return (await axios.get(`${SPRING_BASE_URL}/trades`)).data; }
    catch (err) { throw handleError(err); }
  },
  addTrade: async (trade) => {
    try { return (await axios.post(`${SPRING_BASE_URL}/trades/trade`, trade)).data; }
    catch (err) { throw handleError(err); }
  },
  getPortfolioSummary: async (clientId) => {
    try { return (await axios.get(`${SPRING_BASE_URL}/portfolio/summary/${clientId}`)).data; }
    catch (err) { throw handleError(err); }
  },

  getProfileStats: async (clientId) => {
    try { return (await axios.get(`${SPRING_BASE_URL}/profile/stats/${clientId}`)).data; }
    catch (err) { throw handleError(err); }
  },

  // Paypal
  createPaypalPayment: async (amount) => {
  return (await axios.post(`${SPRING_BASE_URL}/paypal/create-payment?amount=${amount}`)).data;
},
executePaypalPayment: async (paymentId, PayerID, clientId) => {
  return (await axios.get(`${SPRING_BASE_URL}/paypal/execute-payment`, {
    params: { paymentId, PayerID, clientId }
  })).data;
},

  // Activity
  logActivity: async (activityDto) => {
    try { return (await axios.post(`${SPRING_BASE_URL}/activity`, activityDto)).data; }
    catch (err) { throw handleError(err); }
  },
  getClientActivities: async (clientId) => {
    try { return (await axios.get(`${SPRING_BASE_URL}/activity/${clientId}`)).data; }
    catch (err) { throw handleError(err); }
  }
};

module.exports = { ...springService, handleError };
