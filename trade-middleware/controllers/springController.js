// controllers/springController.js
const springService = require("../services/springService");

const sendOrError = (res, data) => res.json(data);

const springController = {
  // Users / Auth
  getUsers: async (req, res, next) => {
    try {
      const users = await springService.getUsersByEmail(req.query.email);
      sendOrError(res, users);
    } catch (err) { next(err); }
  },

  register: async (req, res, next) => {
    try {
      const out = await springService.registerClient(req.body);
      sendOrError(res, out);
    } catch (err) { next(err); }
  },

  updateBalance: async (req, res, next) => {
    try {
      const { clientId } = req.params;
      const { amount } = req.body;
      const updated = await springService.updateUserBalance(clientId, amount);
      sendOrError(res, updated);
    } catch (err) { next(err); }
  },

  signIn: async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const out = await springService.signIn(email, password);
      sendOrError(res, out);
    } catch (err) { next(err); }
  },

  logout: async (req, res, next) => {
    try {
      const { clientId } = req.body;
      const out = await springService.logout(clientId);
      sendOrError(res, out);
    } catch (err) { next(err); }
  },

  // Preferences
  getPreferences: async (req, res, next) => {
    try {
      const pref = await springService.getPreferences(req.params.clientId);
      sendOrError(res, pref);
    } catch (err) { next(err); }
  },

  savePreference: async (req, res, next) => {
    try {
      const saved = await springService.savePreference(req.body);
      sendOrError(res, saved);
    } catch (err) { next(err); }
  },

  // Trades / prices
  getPrices: async (req, res, next) => {
    try {
      const prices = await springService.getPrices();
      sendOrError(res, prices);
    } catch (err) { next(err); }
  },

  executeTrade: async (req, res, next) => {
    try {
      const order = req.body;
      const trade = await springService.executeTrade(order);
      sendOrError(res, trade);
    } catch (err) { next(err); }
  },

  // Watchlist
  addToWatchlist: async (req, res, next) => {
    try {
      const { clientId, instrumentId } = req.body;
      const out = await springService.addToWatchlist(clientId, instrumentId);
      sendOrError(res, out);
    } catch (err) { next(err); }
  },

  getWatchlist: async (req, res, next) => {
    try {
      const { clientId } = req.params;
      const list = await springService.getWatchlist(clientId);
      sendOrError(res, list);
    } catch (err) { next(err); }
  },

  removeFromWatchlist: async (req, res, next) => {
    try {
      const { clientId, instrumentId } = req.params;
      const out = await springService.removeFromWatchlist(clientId, instrumentId);
      sendOrError(res, out);
    } catch (err) { next(err); }
  },

  // Orders / history
  getOrders: async (req, res, next) => {
    try {
      const orders = await springService.getOrders();
      sendOrError(res, orders);
    } catch (err) { next(err); }
  },

  getOrdersByClientId: async (req, res, next) => {
    try {
      const { clientId } = req.params;
      const orders = await springService.getOrdersByClientId(clientId);
      sendOrError(res, orders);
    } catch (err) { next(err); }
  },

  // Holdings / trades
  getHoldingsQuery: async (req, res, next) => {
    try {
      const clientId = req.query.clientId;
      const holdings = await springService.getHoldingsByQuery(clientId);
      sendOrError(res, holdings);
    } catch (err) { next(err); }
  },

  getTrades: async (req, res, next) => {
    try {
      const trades = await springService.getTrades();
      sendOrError(res, trades);
    } catch (err) { next(err); }
  },

  addTrade: async (req, res, next) => {
    try {
      const trade = await springService.addTrade(req.body);
      sendOrError(res, trade);
    } catch (err) { next(err); }
  },

  getPortfolioSummary: async (req, res, next) => {
    try {
      const { clientId } = req.params;
      const summary = await springService.getPortfolioSummary(clientId);
      sendOrError(res, summary);
    } catch (err) { next(err); }
  },

  getProfileStats: async (req, res, next) => {
    try {
      const { clientId } = req.params;
      const stats = await springService.getProfileStats(clientId);
      sendOrError(res, stats);
    } catch (err) { next(err); }
  },

  // Paypal
  createPaypalPayment: async (req, res, next) => {
  try {
    const { amount } = req.query;
    const out = await springService.createPaypalPayment(amount); // calls Spring Boot
    res.json(out);
  } catch (err) { next(err); }
},

executePaypalPayment: async (req, res, next) => {
  try {
    const { paymentId, PayerID, clientId } = req.query;
    const out = await springService.executePaypalPayment(paymentId, PayerID, clientId); // calls Spring Boot
    res.json(out);
  } catch (err) { next(err); }
},

  // Activity
  logActivity: async (req, res, next) => {
    try {
      await springService.logActivity(req.body);
      res.status(201).json({ message: "Activity logged" });
    } catch (err) { next(err); }
  },

  getClientActivities: async (req, res, next) => {
    try {
      const activities = await springService.getClientActivities(req.params.clientId);
      sendOrError(res, activities);
    } catch (err) { next(err); }
  }
};

module.exports = springController;
