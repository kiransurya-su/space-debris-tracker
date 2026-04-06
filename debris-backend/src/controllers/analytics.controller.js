const mlService = require("../services/ml.service");
const { getSolarFluxData } = require("../services/space_weather.service");
const Satellite = require("../models/Satellite");
const Conjunction = require("../models/Conjunction");
const logger = require("../utils/logger");

/**
 * [NEW] AI Intelligence Endpoints (Phase 2 & 3 Integration)
 */
exports.getAnomalies = async (req, res) => {
    try {
        const satellites = await Satellite.find().limit(500).lean();
        const anomalies = await mlService.getAnomalies(satellites);
        res.json({ count: anomalies.length, anomalies, timestamp: new Date() });
    } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getSpaceWeather = async (req, res) => {
    try {
        const weather = await getSolarFluxData();
        const matrix = await mlService.getRiskMatrix(weather.f107);
        res.json({ solarFlux: weather, riskMatrix: matrix });
    } catch (e) { res.status(500).json({ error: e.message }); }
};

/**
 * Prediction Handlers for DSI Page
 */
exports.getGrowth = async (req, res) => res.json({ data: await mlService.getGrowthPrediction() });
exports.getRiskMatrix = async (req, res) => res.json({ data: await mlService.getRiskMatrix() });
exports.getOrbitalDecay = async (req, res) => res.json({ data: await mlService.getOrbitalDecay() });
exports.getConjFreq = async (req, res) => res.json({ data: await mlService.getConjunctionFrequency() });
exports.getSources = async (req, res) => res.json({ data: await mlService.getDebrisSources() });
exports.getKesslerIndex = async (req, res) => res.json({ data: await mlService.getKesslerIndex() });

/**
 * [RESTORED] Original Dashboard Analytics
 */
exports.getSummary = async (req, res) => {
    const totalSatellites = await Satellite.countDocuments();
    const highRiskCount = await Conjunction.countDocuments({ riskScore: { $gt: 0.8 } });
    res.json({ totalSatellites, highRiskCount });
};

exports.getDistribution = async (req, res) => {
    const stats = await Satellite.aggregate([
        { $project: { zone: { $cond: [ { $lt: ["$position.altitude", 2000] }, "LEO", { $cond: [ { $lt: ["$position.altitude", 35786] }, "MEO", "GEO" ] } ] } } },
        { $group: { _id: "$zone", value: { $sum: 1 } } }
    ]);
    res.json({ distribution: stats.map(s => ({ name: s._id, value: s.value })) });
};

exports.getRiskTrend = async (req, res) => {
    const trend = await Conjunction.find().sort("-timestamp").limit(10).lean();
    res.json({ trend: trend.map(t => ({ time: new Date(t.timestamp).toLocaleTimeString(), risk: t.riskScore })).reverse() });
};

exports.getHistory = async (req, res) => {
    const conjunctions = await Conjunction.find().sort("-timestamp").limit(req.query.limit || 10).lean();
    res.json({ data: conjunctions });
};
