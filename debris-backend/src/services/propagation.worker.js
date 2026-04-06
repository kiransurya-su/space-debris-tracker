const { parentPort } = require("worker_threads");
const satellite = require("satellite.js");

/**
 * Propagates a single satellite and returns its state.
 */
const propagateOne = (tle1, tle2, timestamp) => {
  try {
    const satrec = satellite.twoline2satrec(tle1, tle2);
    const date = new Date(timestamp);
    const pv = satellite.propagate(satrec, date);

    if (!pv || !pv.position) return null;

    const gmst = satellite.gstime(date);
    const geo = satellite.eciToGeodetic(pv.position, gmst);

    return {
      latitude: satellite.degreesLat(geo.latitude),
      longitude: satellite.degreesLong(geo.longitude),
      altitude: geo.height,
      eci: pv.position,
      velocity: pv.velocity,
    };
  } catch (err) {
    return null;
  }
};

parentPort.on("message", (task) => {
  const { satellites, timestamp } = task;
  
  const results = satellites.map((sat) => {
    const state = propagateOne(sat.line1, sat.line2, timestamp);
    if (!state) return null;
    
    return {
      _id: sat._id,
      name: sat.name,
      type: sat.type,
      ...state
    };
  }).filter(s => s !== null);

  parentPort.postMessage(results);
});
