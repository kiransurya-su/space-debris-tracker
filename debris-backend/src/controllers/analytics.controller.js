const Satellite = require("../models/Satellite");
const Conjunction = require("../models/Conjunction");
const mlService = require("../services/ml.service");

exports.getSummary = async (req, res) => {
    try {
        const totalSatellites = await Satellite.countDocuments();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const highRiskCount = await Conjunction.countDocuments({
            riskScore: { $gt: 0.5 },
            timestamp: { $gte: yesterday }
        });
        res.json({ totalSatellites, highRiskCount, timestamp: new Date() });
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch analytics summary", details: error.message });
    }
};

exports.getHistory = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 100;
        const skip = (page - 1) * limit;
        const total = await Conjunction.countDocuments();
        const data = await Conjunction.find().sort({ timestamp: -1 }).skip(skip).limit(limit).lean();
        res.json({ total, page, pages: Math.ceil(total / limit), data });
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch history", details: error.message });
    }
};

exports.getDistribution = async (req, res) => {
    try {
        const satellites = await Satellite.find({}, { 'position.altitude': 1 }).lean();
        let leo = 0, meo = 0, geo = 0, heo = 0;
        for (const sat of satellites) {
            const alt = sat.position?.altitude || 0;
            if (alt < 2000) leo++;
            else if (alt < 20200) meo++;
            else if (alt < 35800) geo++;
            else heo++;
        }
        res.json({
            distribution: [
                { name: 'LEO', value: leo, description: '< 2,000 km' },
                { name: 'MEO', value: meo, description: '2,000 - 20,200 km' },
                { name: 'GEO', value: geo, description: '20,200 - 35,800 km' },
                { name: 'HEO', value: heo, description: '> 35,800 km' }
            ],
            total: satellites.length
        });
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch distribution", details: error.message });
    }
};

exports.getRiskTrend = async (req, res) => {
    try {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const conjunctions = await Conjunction.find({ timestamp: { $gte: yesterday } }).sort({ timestamp: 1 }).lean();
        const trendMap = new Map();
        for (const conj of conjunctions) {
            const date = new Date(conj.timestamp);
            date.setMinutes(Math.floor(date.getMinutes() / 30) * 30, 0, 0);
            const timeKey = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
            const existing = trendMap.get(timeKey);
            if (!existing || conj.riskScore > existing.risk) {
                trendMap.set(timeKey, { time: timeKey, risk: parseFloat(conj.riskScore.toFixed(3)), count: (existing?.count || 0) + 1 });
            } else {
                existing.count++;
            }
        }
        res.json({ trend: Array.from(trendMap.values()).slice(-12) });
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch risk trend", details: error.message });
    }
};

// ML Prediction endpoints
exports.getPredictionGrowth = async (req, res) => {
    try { res.json({ data: await mlService.getGrowthPrediction() }); }
    catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getRiskMatrix = async (req, res) => {
    try { res.json({ data: await mlService.getRiskMatrix() }); }
    catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getOrbitalDecay = async (req, res) => {
    try { res.json({ data: await mlService.getOrbitalDecay() }); }
    catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getConjunctionFrequency = async (req, res) => {
    try { res.json({ data: await mlService.getConjunctionFrequency() }); }
    catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getDebrisSources = async (req, res) => {
    try { res.json({ data: await mlService.getDebrisSources() }); }
    catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getKesslerIndex = async (req, res) => {
    try { res.json({ data: await mlService.getKesslerIndex() }); }
    catch (e) { res.status(500).json({ error: e.message }); }
};
