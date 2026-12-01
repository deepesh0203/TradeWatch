// routes/springRoutes.js
const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/springController");


// Users / Auth
router.get("/users", ctrl.getUsers);
router.post("/register", ctrl.register);
router.post("/signin", ctrl.signIn);
router.post("/logout", ctrl.logout);
router.patch("/users/:clientId/balance", ctrl.updateBalance);

// Portfolio
router.get("/portfolio/summary/:clientId", ctrl.getPortfolioSummary);
router.get("/portfolio/holdings", ctrl.getHoldingsQuery); // query param ?clientId=...

// Trades
router.get("/trades/prices", ctrl.getPrices);
router.post("/trades/trade", ctrl.executeTrade);
router.get("/trades", ctrl.getTrades);
router.post("/trades/add", ctrl.addTrade);

// Watchlist
router.post("/trades/watchlist", ctrl.addToWatchlist);
router.get("/trades/watchlist/:clientId", ctrl.getWatchlist);
router.delete("/trades/watchlist/:clientId/:instrumentId", ctrl.removeFromWatchlist);

// Preferences
router.get("/preferences/:clientId", ctrl.getPreferences);
router.post("/preferences", ctrl.savePreference);

// Orders
router.get("/orders", ctrl.getOrders);
router.get("/orders/:clientId", ctrl.getOrdersByClientId);

// Profile / Stats
router.get("/profile/stats/:clientId", ctrl.getProfileStats);

// Paypal
router.post("/paypal/create-payment", ctrl.createPaypalPayment);
router.get("/paypal/execute-payment", ctrl.executePaypalPayment);

// Activity
router.get("/activity/:clientId", ctrl.getClientActivities);
router.post("/activity", ctrl.logActivity);

module.exports = router;
