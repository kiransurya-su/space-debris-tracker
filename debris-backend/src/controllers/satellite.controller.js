const Satellite = require("../models/Satellite");
const fetchTLEData = require("../services/tle.service");
const { propagateAll } = require("../services/orbit.service");
const NodeCache = require("node-cache");

const cache = new NodeCache({ stdTTL: 120 });

exports.updateSatellites = async (req, res) => {
  try {
    const tleData = await fetchTLEData();

    if (!tleData || tleData.length === 0) {
      return res.status(500).json({ error: "Failed to fetch valid TLE data" });
    }

    // Phase 1: Parallel Bulk Propagation using Worker Threads
    console.time("BulkPropagation");
    const propagatedStates = await propagateAll(tleData);
    console.timeEnd("BulkPropagation");

    if (propagatedStates.length === 0) {
      return res.status(500).json({ error: "No satellites could be propagated" });
    }

    // Phase 2: High-Performance Database Bulk Write
    const bulkOps = propagatedStates.map(sat => ({
      updateOne: {
        filter: { name: sat.name },
        update: {
          $set: {
            name: sat.name,
            tleLine1: sat.line1 || "", // Worker needs to return these if we want to update them
            tleLine2: sat.line2 || "",
            position: {
              latitude: sat.latitude,
              longitude: sat.longitude,
              altitude: sat.altitude
            },
            eci: sat.eci,
            velocity: sat.velocity,
            type: sat.type,
            updatedAt: new Date()
          }
        },
        upsert: true
      }
    }));

    await Satellite.bulkWrite(bulkOps);

    // Fetch the updated satellites for the frontend (or just send the states)
    // For large datasets, we might want to only send a subset or use a more efficient stream.
    const updatedSatellites = await Satellite.find({
      name: { $in: propagatedStates.map(s => s.name) }
    }).lean();

    // Broadcast updates via WebSocket
    if (req.app) {
      const wss = req.app.get("wss");
      if (wss) {
        const WebSocket = require("ws");
        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ type: "TRACKING_UPDATE", data: updatedSatellites }));
          }
        });
      }
    }

    cache.flushAll();

    res.json({ 
        message: "Satellites Updated Properly (Parallelized)", 
        count: updatedSatellites.length,
        propagationTime: "See server logs"
    });
  } catch (error) {
    console.error("Error updating satellites:", error.message);
    res.status(500).json({ error: "Failed to update satellites", details: error.message });
  }
};


exports.getSatellites = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 100;
    const cacheKey = `satellites_page_${page}_limit_${limit}`;

    const cachedData = cache.get(cacheKey);
    if (cachedData) {
      return res.json(cachedData);
    }

    const skip = (page - 1) * limit;

    const total = await Satellite.countDocuments();
    const data = await Satellite.find().skip(skip).limit(limit).lean();

    const response = {
      total,
      page,
      pages: Math.ceil(total / limit),
      data
    };

    cache.set(cacheKey, response);
    res.json(response);
  } catch (error) {
    console.error("Error fetching satellites from DB:", error.message);
    res.status(500).json({ error: "Failed to fetch satellites", details: error.message });
  }
};