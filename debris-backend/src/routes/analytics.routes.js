const express = require("express");
const router = express.Router();
const controller = require("../controllers/analytics.controller");

router.get("/summary", controller.getSummary);
router.get("/history", controller.getHistory);
router.get("/distribution", controller.getDistribution);
router.get("/risk-trend", controller.getRiskTrend);

// ML Prediction Endpoints
router.get("/prediction/growth", controller.getPredictionGrowth);
router.get("/prediction/risk-matrix", controller.getRiskMatrix);
router.get("/prediction/orbital-decay", controller.getOrbitalDecay);
router.get("/prediction/conjunction-frequency", controller.getConjunctionFrequency);
router.get("/prediction/debris-sources", controller.getDebrisSources);
router.get("/prediction/kessler-index", controller.getKesslerIndex);

module.exports = router;
