const axios = require('axios');
const logger = require('../utils/logger');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8001';

const mlGet = async (endpoint, params = {}) => {
  try {
    const response = await axios.get(`${ML_SERVICE_URL}${endpoint}`, { params, timeout: 5000 });
    return response.data;
  } catch (e) {
    logger.error(`ML Service Error [GET ${endpoint}]: ${e.message}`);
    return { data: [] };
  }
};

const getRiskScore = async (features) => {
  const { distance, relativeVelocity, altitudeDifference } = features;
  try {
    const response = await axios.post(`${ML_SERVICE_URL}/predict-risk`, {
      distance, relativeVelocity, altitudeDifference
    }, { timeout: 2000 });
    if (response.data && response.data.risk_score !== undefined) {
      return response.data.risk_score;
    }
  } catch (error) {
    if (!getRiskScore._lastWarnTime || Date.now() - getRiskScore._lastWarnTime > 60000) {
      logger.warn(`ML Risk Predictor unavailable (${error.message}), using fallback`);
      getRiskScore._lastWarnTime = Date.now();
    }
  }
  const proximityRisk = Math.exp(-distance / 3);
  const altitudeRisk = Math.exp(-altitudeDifference / 15);
  const velocityRisk = Math.min(relativeVelocity / 5, 1);
  return proximityRisk * 0.55 + altitudeRisk * 0.30 + velocityRisk * 0.15;
};

const getAnomalies = async (satellite_data) => {
    try {
        const payload = satellite_data.map(sat => ({
            name: sat.name,
            altitude: sat.position.altitude,
            velocity_x: sat.velocity.x,
            velocity_y: sat.velocity.y,
            velocity_z: sat.velocity.z
        }));

        const response = await axios.post(`${ML_SERVICE_URL}/analyze-anomalies`, payload, { timeout: 5000 });
        return response.data.anomalies || [];
    } catch (e) {
        logger.error(`Anomaly analysis failed: ${e.message}`);
        return [];
    }
};

module.exports = {
  getRiskScore,
  getAnomalies,
  getGrowthPrediction: async () => (await mlGet('/predict-growth')).prediction || [],
  getRiskMatrix: async (flux) => (await mlGet('/risk-matrix', { solar_flux: flux })).matrix || [],
  getOrbitalDecay: async () => (await mlGet('/orbital-decay')).data || [],
  getConjunctionFrequency: async () => (await mlGet('/conjunction-frequency')).data || [],
  getDebrisSources: async () => (await mlGet('/debris-sources')).data || { by_type: [], by_nation: [] },
  getKesslerIndex: async () => (await mlGet('/kessler-index')).data || []
};