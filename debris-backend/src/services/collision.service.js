const { calculateDistance, calculateRelativeVelocity } = require("./math.utils");
const { getRiskScore } = require("./ml.service");
const Conjunction = require("../models/Conjunction");
const logger = require("../utils/logger");

const ALTITUDE_THRESHOLD = 50;
const DISTANCE_THRESHOLD = 20;
// Grid cell size in kilometers. Needs to be at least DISTANCE_THRESHOLD to ensure we don't miss any.
const CELL_SIZE = 50;

// Helper to calculate the 3D grid key for a given ECI position
const getGridKey = (eci) => {
  const cx = Math.floor(eci.x / CELL_SIZE);
  const cy = Math.floor(eci.y / CELL_SIZE);
  const cz = Math.floor(eci.z / CELL_SIZE);
  return `${cx},${cy},${cz}`;
};

// Helper to get keys for the cell and its 26 immediate 3D neighbors
function getNeighborKeys(eci) {
  const cx = Math.floor(eci.x / CELL_SIZE);
  const cy = Math.floor(eci.y / CELL_SIZE);
  const cz = Math.floor(eci.z / CELL_SIZE);
  const keys = [];

  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        keys.push(`${cx + dx},${cy + dy},${cz + dz}`);
      }
    }
  }
  return keys;
}

const checkCollisions = async (satellites) => {
  const results = [];
  const grid = new Map();

  // Phase 1: Spatial Hashing - Bucket satellites into the 3D grid based on ECI
  for (const sat of satellites) {
    if (!sat.eci || !sat.position) continue;
    const key = getGridKey(sat.eci);
    if (!grid.has(key)) {
      grid.set(key, []);
    }
    grid.get(key).push(sat);
  }

  // Set to keep track of evaluated pairs to avoid checking A->B and B->A
  const evaluatedPairs = new Set();

  // Phase 2: Check collisions only within neighboring cells
  for (const satA of satellites) {
    if (!satA.eci || !satA.position) continue;

    // Check this satellite against objects in its local 3x3x3 cell neighborhood
    const neighborKeys = getNeighborKeys(satA.eci);

    for (const key of neighborKeys) {
      const neighbors = grid.get(key) || [];

      for (const satB of neighbors) {
        // Skip self
        if (satA._id.toString() === satB._id.toString()) continue;

        // Ensure we only evaluate each unique pair once
        const pairId = [satA._id.toString(), satB._id.toString()].sort().join('-');
        if (evaluatedPairs.has(pairId)) continue;
        evaluatedPairs.add(pairId);

        // Standard collision checks
        const altitudeDiff = Math.abs(satA.position.altitude - satB.position.altitude);
        if (altitudeDiff > ALTITUDE_THRESHOLD) continue;

        const distance = calculateDistance(satA.eci, satB.eci);
        if (distance > DISTANCE_THRESHOLD) continue;

        const relativeVelocity = calculateRelativeVelocity(satA.velocity, satB.velocity);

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

          // Basic Alerting Mechanism
          if (riskScore > 0.8) {
            logger.warn(`HIGH RISK ALERT: ${satA.name} and ${satB.name} have a collision risk of ${(riskScore * 100).toFixed(2)}%!`);
          }
        }
      }
    }
  }

  return results;
};

module.exports = checkCollisions;