const mongoose = require("mongoose");

const SatelliteSchema = new mongoose.Schema({
  name: String,
  tleLine1: String,
  tleLine2: String,
  position: {
    latitude: Number,
    longitude: Number,
    altitude: Number
  },
  eci: {
    x: Number,
    y: Number,
    z: Number
  },
  velocity: {
    x: Number,
    y: Number,
    z: Number
  },
  type: {
    type: String,
    enum: ['SATELLITE', 'DEBRIS'],
    default: 'SATELLITE'
  },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Satellite", SatelliteSchema);