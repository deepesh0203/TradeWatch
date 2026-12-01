const express = require("express");
const flaskController = require("../controllers/flaskController");
const router = express.Router();

router.post("/recommend", async (req, res) => {
  try {
    const recommendations = await flaskController.recommend(req.body);
    res.status(200).json(recommendations);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

module.exports = router;
