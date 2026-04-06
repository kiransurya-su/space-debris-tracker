const { RBush3D: RBush } = require("rbush-3d");
const { calculateDistance, calculateRelativeVelocity } = require("./math.utils");
const { getRiskScore } = require("./ml.service");
const Conjunction = require("../models/Conjunction");
const logger = require("../utils/logger");

const ALTITUDE_THRESHOLD = 50;
const DISTANCE_THRESHOLD = 20;

const checkCollisions = async (satellites) => {
  const results = [];
  
  // Initialize 3D R-Tree
  const tree = new RBush();
  
  // Phase 1: Bulk Load R-Tree with satellite data
  const items = satellites
    .filter(sat => sat.eci && sat.position)
    .map(sat => ({
      minX: sat.eci.x,
      minY: sat.eci.y,
      minZ: sat.eci.z,
      maxX: sat.eci.x,
      maxY: sat.eci.y,
      maxZ: sat.eci.z,
      sat: sat
    }));

  if (items.length === 0) return [];
  tree.load(items);

  // Set to keep track of evaluated pairs to avoid checking A->B and B->A
  const evaluatedPairs = new Set();

  // Phase 2: Query R-Tree for potential neighbors
  for (const itemA of items) {
    const satA = itemA.sat;

    // Search for satellites within the bounding box of our distance threshold
    const neighbors = tree.search({
      minX: satA.eci.x - DISTANCE_THRESHOLD,
      minY: satA.eci.y - DISTANCE_THRESHOLD,
      minZ: satA.eci.z - DISTANCE_THRESHOLD,
      maxX: satA.eci.x + DISTANCE_THRESHOLD,
      maxY: satA.eci.y + DISTANCE_THRESHOLD,
      maxZ: satA.eci.z + DISTANCE_THRESHOLD
    });

    for (const itemB of neighbors) {
      const satB = itemB.sat;

      // Skip self
      if (satA._id.toString() === satB._id.toString()) continue;

      // Ensure we only evaluate each unique pair once
      const pairId = [satA._id.toString(), satB._id.toString()].sort().join("-");
      if (evaluatedPairs.has(pairId)) continue;
      evaluatedPairs.add(pairId);

      // 1. Altitude Check (Faster than full distance calculation)
      const altitudeDiff = Math.abs(satA.position.altitude - satB.position.altitude);
      if (altitudeDiff > ALTITUDE_THRESHOLD) continue;

      // 2. Exact Euclidean Distance Check
      const distance = calculateDistance(satA.eci, satB.eci);
      if (distance > DISTANCE_THRESHOLD) continue;

      // 3. Risk Intelligence Assessment
      const relativeVelocity = calculateRelativeVelocity(satA.velocity, satB.velocity);

      try {
        const riskScore = await getRiskScore({
          distance,
          relativeVelocity,
          altitudeDifference: altitudeDiff
        });

        if (riskScore > 0.5) {
          const record = await Conjunction.create({
            satelliteA: satA.name,
            satelliteB: satB.name,
            distance,
            relativeVelocity,
            riskScore
          });

          results.push(record);

          // High-priority alerting
          if (riskScore > 0.8) {
            logger.warn(`[RTREE] HIGH RISK ALERT: ${satA.name} <-> ${satB.name} | Risk: ${(riskScore * 100).toFixed(1)}% | Dist: ${distance.toFixed(2)}km`);
          }
        }
      } catch (err) {
        logger.error(`Collision Risk Assessment Failed for ${satA.name}/${satB.name}: ${err.message}`);
      }
    }
  }

  return results;
};

module.exports = checkCollisions;