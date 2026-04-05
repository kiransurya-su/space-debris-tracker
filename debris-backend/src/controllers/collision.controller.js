const Satellite = require("../models/Satellite");
const checkCollisions = require("../services/collision.service");

exports.runCollisionCheck = async (req, res) => {
  const satellites = await Satellite.find();
  const results = await checkCollisions(satellites);

  res.json({
    highRiskCount: results.length,
    data: results
  });
};