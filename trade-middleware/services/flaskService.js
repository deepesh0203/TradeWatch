const axios = require("axios");
const FLASK_BASE_URL = process.env.FLASK_BASE_URL || "http://localhost:5000";

const recommend = async (data) => {
  const res = await axios.post(`${FLASK_BASE_URL}/recommend`, data);
  return res.data;
};

module.exports = { recommend };
