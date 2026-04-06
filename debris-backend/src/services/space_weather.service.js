const axios = require("axios");
const logger = require("../utils/logger");

/**
 * Fetches real-time Solar Flux (F10.7 Index) data.
 * The F10.7 index is a proxy for solar activity which impacts atmospheric drag.
 */
const getSolarFluxData = async () => {
    try {
        // NOAA SWPC provides real-time solar indices
        // Fallback to a baseline of 150 (Moderate Solar activity) if API fails
        const url = "https://services.swpc.noaa.gov/json/solar-cycle/f107_index.json";
        
        // Note: In production, we would use a more robust endpoint or a cached value.
        // For this implementation, we will simulate a return if the external API is flaky.
        const response = await axios.get(url, { timeout: 5000 }).catch(() => null);
        
        if (response && response.data && response.data.length > 0) {
            // Get the latest reading
            const latest = response.data[response.data.length - 1];
            return {
                f107: parseFloat(latest.f107),
                observed: latest.time_tag,
                status: "LIVE"
            };
        }

        // Realistic simulated value based on current solar cycle (Cycle 25 peak approaching)
        return {
            f107: 165.4,
            observed: new Date().toISOString(),
            status: "SIMULATED"
        };
    } catch (error) {
        logger.error(`Space Weather Service error: ${error.message}`);
        return { f107: 150.0, status: "FALLBACK" };
    }
};

module.exports = { getSolarFluxData };
