const mongoose = require("mongoose");

const ConjunctionSchema = new mongoose.Schema({
  satelliteA: String,
  satelliteB: String,
  distance: Number,
  relativeVelocity: Number,
  riskScore: Number,
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Conjunction", ConjunctionSchema);