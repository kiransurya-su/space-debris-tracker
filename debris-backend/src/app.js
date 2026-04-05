const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const logger = require("./utils/logger");

const satelliteRoutes = require("./routes/satellite.routes");
const collisionRoutes = require("./routes/collision.routes");
const analyticsRoutes = require("./routes/analytics.routes");

const app = express();

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10000, // Increased for local Dev polling
  message: "Too many requests from this IP, please try again after 15 minutes"
});

app.use(cors());
app.use(express.json());
app.use(limiter);

// Custom logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

app.use("/api/satellites", satelliteRoutes);
app.use("/api/collisions", collisionRoutes);
app.use("/api/analytics", analyticsRoutes);

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date() });
});

app.get("/", (req, res) => {
  res.send("Space Debris Tracker API Running");
});

module.exports = app;