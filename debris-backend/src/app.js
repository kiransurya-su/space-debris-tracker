const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const logger = require("./utils/logger");
const connectDB = require("./config/db");

const satelliteRoutes = require("./routes/satellite.routes");
const collisionRoutes = require("./routes/collision.routes");
const analyticsRoutes = require("./routes/analytics.routes");

// Import automation logic for Vercel Cron
const { updateSatellites } = require("./controllers/satellite.controller");
const Satellite = require("./models/Satellite");
const checkCollisions = require("./services/collision.service");

const app = express();

// Database Connection Middleware
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    logger.error("Failed to connect to database in middleware");
    res.status(500).json({ error: "Database connection failed" });
  }
});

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

// Vercel Cron Automation Endpoint
app.get("/api/automation/run", async (req, res) => {
  logger.info("Vercel Cron: Running automation sweep...");
  try {
    // 1. Update Satellites (TLE Sweep)
    await updateSatellites(req, res);
    
    // 2. Collision Check
    const satellites = await Satellite.find().lean();
    const results = await checkCollisions(satellites);
    
    res.status(200).json({ 
      message: "Automation sweep complete", 
      satellitesProcessed: satellites.length,
      collisionsFound: results.length 
    });
  } catch (error) {
    logger.error(`Vercel Cron Error: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date() });
});

app.get("/", (req, res) => {
  res.send("Space Debris Tracker API Running");
});

module.exports = app;