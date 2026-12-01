function errorHandler(err, req, res, next) {
  console.error("❌ Error:", err.message);
  res.status(err.response?.status || 500).json({
    error: err.message,
    details: err.response?.data || "Unexpected error in Node middleware",
  });
}

module.exports = { errorHandler };
