require("dotenv").config();
const http = require("http");
const WebSocket = require("ws");
const cron = require("node-cron");
const app = require("./app");
const connectDB = require("./config/db");
const logger = require("./utils/logger");
const { updateSatellites } = require("./controllers/satellite.controller");
const Satellite = require("./models/Satellite");
const checkCollisions = require("./services/collision.service");

connectDB();

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

// WebSocket server attached to the standard HTTP server
const wss = new WebSocket.Server({ server });

wss.on("connection", (ws) => {
  logger.info("New WebSocket client connected");

  ws.on("close", () => {
    logger.info("WebSocket client disconnected");
  });
});

// Broadcast helper
app.set("wss", wss); // Make wss accessible in routes via req.app.get('wss')

// Initial automation: Run database update immediately on startup
(async () => {
  logger.info("Automation: Running initial TLE sweep on startup...");
  try {
    const req = { app };
    const res = { json: () => { }, status: () => ({ json: () => { } }) };
    await updateSatellites(req, res);
    logger.info("Automation: Initial TLE sweep complete.");
    
    // Initial collision check
    const satellites = await Satellite.find().lean();
    const results = await checkCollisions(satellites);
    logger.info(`Automation: Initial collision sweep complete. Found ${results.length} events.`);
  } catch (error) {
    logger.error(`Automation startup error: ${error.message}`);
  }
})();

// Cron job to auto-update every 10 seconds for real-time tracking
cron.schedule("*/10 * * * * *", async () => {
  logger.info("Automation: Running lively update (10s interval)...");
  try {
    const req = { app };
    const res = { json: () => { }, status: () => ({ json: () => { } }) };
    await updateSatellites(req, res);
    
    // Auto-run collision checks
    const satellites = await Satellite.find().lean();
    const results = await checkCollisions(satellites);
    if (results.length > 0) {
      logger.info(`Automation: Collision check found ${results.length} high-risk events.`);
    }

  } catch (error) {
    logger.error(`Automation 10s loop error: ${error.message}`);
  }
});

server.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});