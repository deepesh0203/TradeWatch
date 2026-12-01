const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const winston = require("winston");
require("dotenv").config();

const springRoutes = require("./routes/springRoutes");
const flaskRoutes = require("./routes/flaskRoutes");
const { errorHandler } = require("./middlewares/errorHandler");

const app = express();

// ------------------ Winston Logger Setup ------------------
const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
    new winston.transports.File({ filename: "logs/combined.log" })
  ]
});

// Add console output in dev/test
if (process.env.NODE_ENV !== "production") {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple()
    })
  );
}

// ------------------ Global Middlewares ------------------
app.use(cors({ origin: "http://localhost:4200" }));
app.use(express.json());

// Rate limiter: max 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: { status: 429, error: "Too many requests, please try again later." }
});
app.use(limiter);

// Morgan (pipe logs into winston)
if (process.env.NODE_ENV !== "test") {
  app.use(
    morgan("combined", {
      stream: {
        write: (message) => logger.info(message.trim())
      }
    })
  );
}

// ------------------ Routes ------------------
app.use("/spring", springRoutes);
app.use("/flask", flaskRoutes);

// ------------------ Error Handler ------------------
app.use((err, req, res, next) => {
  logger.error("🔥 Middleware caught error", { error: err });

  const status = err.status && Number.isInteger(err.status) ? err.status : 500;
  const message = err.message || "Unexpected error in Node middleware";

  res.status(status).json({
    status,
    error: message
  });
});

// ------------------ Start Server ------------------
const PORT = process.env.PORT || 3031;
app.listen(PORT, () =>
  logger.info(`✅ Node middleware running on port ${PORT}`)
);

module.exports = app; // useful for testing
