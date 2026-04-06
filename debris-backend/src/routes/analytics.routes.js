const express = require("express");
const router = express.Router();
const analyticsController = require("../controllers/analytics.controller");

/**
 * ORIGINAL DASHBOARD ENDPOINTS
 */
router.get("/summary", analyticsController.getSummary);
router.get("/distribution", analyticsController.getDistribution);
router.get("/risk-trend", analyticsController.getRiskTrend);
router.get("/history", analyticsController.getHistory);

/**
 * NEW AI ENHANCED ENDPOINTS (PHASE 2 & 3)
 */
router.get("/anomalies", analyticsController.getAnomalies);
router.get("/space-weather", analyticsController.getSpaceWeather);
router.get("/kessler-index", analyticsController.getKesslerIndex);

/**
 * PREDICTION ENGINE SUB-ROUTES (DSI PAGE)
 * Path: /api/analytics/prediction/*
 */
const predictRouter = express.Router();
predictRouter.get("/growth", analyticsController.getGrowth);
predictRouter.get("/risk-matrix", analyticsController.getRiskMatrix);
predictRouter.get("/orbital-decay", analyticsController.getOrbitalDecay);
predictRouter.get("/conjunction-frequency", analyticsController.getConjFreq);
predictRouter.get("/debris-sources", analyticsController.getSources);
predictRouter.get("/kessler-index", analyticsController.getKesslerIndex);

router.use("/prediction", predictRouter);

module.exports = router;
