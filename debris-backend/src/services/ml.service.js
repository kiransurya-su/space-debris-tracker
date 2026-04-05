const axios = require('axios');
const logger = require('../utils/logger');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8001';

const getRiskScore = async (features) => {
  const { distance, relativeVelocity, altitudeDifference } = features;
  try {
    const response = await axios.post(`${ML_SERVICE_URL}/predict-risk`, {
      distance, relativeVelocity, altitudeDifference
    }, { timeout: 2000 });
    if (response.data && response.data.risk_score !== undefined) {
      return response.data.risk_score;
    }
    logger.warn('ML Service returned unexpected response, using fallback');
  } catch (error) {
    if (!getRiskScore._lastWarnTime || Date.now() - getRiskScore._lastWarnTime > 60000) {
      logger.warn(`ML Service unavailable (${error.message}), using fallback`);
      getRiskScore._lastWarnTime = Date.now();
    }
  }
  const proximityRisk = Math.exp(-distance / 3);
  const altitudeRisk = Math.exp(-altitudeDifference / 15);
  const velocityRisk = Math.min(relativeVelocity / 5, 1);
  const score = proximityRisk * 0.55 + altitudeRisk * 0.30 + velocityRisk * 0.15;
  return Math.min(Math.max(score, 0), 1);
};

const mlGet = async (endpoint) => {
  const response = await axios.get(`${ML_SERVICE_URL}${endpoint}`, { timeout: 5000 });
  return response.data;
};

const getGrowthPrediction = async () => {
  try {
    const res = await mlGet('/predict-growth');
    return res.prediction;
  } catch (e) {
    logger.error(`Growth prediction failed: ${e.message}`);
    return Array.from({ length: 11 }, (_, i) => ({ year: 2026 + i, count: 35000 + 2800 * i }));
  }
};

const getRiskMatrix = async () => {
  try {
    const res = await mlGet('/risk-matrix');
    return res.matrix;
  } catch (e) {
    logger.error(`Risk matrix failed: ${e.message || e.code}`);
    return [];
  }
};

const getOrbitalDecay = async () => {
  try {
    const res = await mlGet('/orbital-decay');
    return res.data;
  } catch (e) {
    logger.error(`Orbital decay failed: ${e.message}`);
    return [];
  }
};

const getConjunctionFrequency = async () => {
  try {
    const res = await mlGet('/conjunction-frequency');
    return res.data;
  } catch (e) {
    logger.error(`Conjunction frequency failed: ${e.message}`);
    return [];
  }
};

const getDebrisSources = async () => {
  try {
    const res = await mlGet('/debris-sources');
    return res.data;
  } catch (e) {
    logger.error(`Debris sources failed: ${e.message}`);
    return { by_type: [], by_nation: [] };
  }
};

const getKesslerIndex = async () => {
  try {
    const res = await mlGet('/kessler-index');
    return res.data;
  } catch (e) {
    logger.error(`Kessler index failed: ${e.message}`);
    return [];
  }
};

module.exports = {
  getRiskScore,
  getGrowthPrediction,
  getRiskMatrix,
  getOrbitalDecay,
  getConjunctionFrequency,
  getDebrisSources,
  getKesslerIndex
};