const fs = require('fs');
const path = require('path');
const axios = require('axios');
const NodeCache = require('node-cache');
const logger = require('../utils/logger');

// Cache TLE data for 2 hours (Celestrak only updates every ~2 hours)
const tleCache = new NodeCache({ stdTTL: 7200 });
const CACHE_KEY = 'tle_combined_data';

// Celestrak TLE group definitions
const TLE_GROUPS = {
  SATELLITE: ['stations', 'visual', 'weather', 'active'],
  DEBRIS: ['iridium-33-debris', 'cosmos-2251-debris', 'fengyun-1c-debris', 'cosmos-1408-debris', '1999-025a-debris']
};

/**
 * Parse raw TLE text into an array of satellite objects.
 * TLE format: 3 lines per satellite (name, line1, line2)
 */
const parseTLEText = (rawData, type = 'SATELLITE') => {
  const lines = rawData.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const satellites = [];

  for (let i = 0; i < lines.length; i += 3) {
    if (lines[i] && lines[i + 1] && lines[i + 2]) {
      // Validate TLE lines start with '1 ' and '2 '
      if (lines[i + 1].startsWith('1 ') && lines[i + 2].startsWith('2 ')) {
        satellites.push({
          name: lines[i].trim(),
          line1: lines[i + 1].trim(),
          line2: lines[i + 2].trim(),
          type: type
        });
      }
    }
  }

  return satellites;
};

/**
 * Try fetching live TLE data from Celestrak for a specific group.
 */
const fetchGroupData = async (group, type) => {
  const url = `https://celestrak.org/NORAD/elements/gp.php?GROUP=${group}&FORMAT=tle`;
  try {
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'DebrisTracker/1.0 (Educational Project)'
      }
    });

    if (response.data && typeof response.data === 'string' && !response.data.includes('<!DOCTYPE')) {
      const parsed = parseTLEText(response.data, type);
      if (parsed.length > 0) {
        logger.info(`TLE: Fetched ${parsed.length} objects for group ${group} (${type})`);
        return parsed;
      }
    }
    return [];
  } catch (error) {
    logger.warn(`TLE: Failed to fetch group ${group}: ${error.message}`);
    return [];
  }
};

/**
 * Fetch live TLE data from Celestrak for all groups.
 */
const fetchTLEData = async () => {
  // Check cache first
  const cached = tleCache.get(CACHE_KEY);
  if (cached) {
    return cached;
  }

  logger.info('TLE: Starting global TLE fetch from Celestrak...');
  let allSatellites = [];

  // Always include local dataset first (so live updates can overwrite if they overlap)
  const localSats = readLocalTLEData();
  allSatellites = [...localSats];

  // Fetch SATELLITE groups
  for (const group of TLE_GROUPS.SATELLITE) {
    const data = await fetchGroupData(group, 'SATELLITE');
    allSatellites = [...allSatellites, ...data];
  }

  // Fetch DEBRIS groups
  for (const group of TLE_GROUPS.DEBRIS) {
    const data = await fetchGroupData(group, 'DEBRIS');
    allSatellites = [...allSatellites, ...data];
  }

  // Deduplicate by name + TLE content to avoid double counting across sources (Live vs Local)
  const uniqueSats = Array.from(new Map(allSatellites.map(item => [item.name + item.line1, item])).values());

  if (uniqueSats.length > 0) {
    logger.info(`TLE: Successfully consolidated ${uniqueSats.length} unique objects (Local + Live)`);
    tleCache.set(CACHE_KEY, uniqueSats);
    return uniqueSats;
  }

  // If both failed (should be unlikely given local), return empty
  return [];
};

/**
 * Read TLE data from the local seed file (celes_data.txt)
 */
const readLocalTLEData = () => {
  try {
    const filePath = path.join(__dirname, '../../celes_data.txt');
    if (!fs.existsSync(filePath)) {
      logger.error(`TLE: Local seed file not found at ${filePath}`);
      return [];
    }
    const rawData = fs.readFileSync(filePath, 'utf-8');
    const satellites = parseTLEText(rawData, 'SATELLITE');

    logger.info(`TLE: Loaded ${satellites.length} satellites from local seed file`);
    return satellites;
  } catch (error) {
    logger.error(`TLE: Error reading local TLE data: ${error.message}`);
    return [];
  }
};

module.exports = fetchTLEData;