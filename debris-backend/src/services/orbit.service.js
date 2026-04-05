const satellite = require("satellite.js");

const propagateOrbit = (tle1, tle2) => {
  const satrec = satellite.twoline2satrec(tle1, tle2);
  const now = new Date();

  const pv = satellite.propagate(satrec, now);
  if (!pv.position) return null;

  const gmst = satellite.gstime(now);
  const geo = satellite.eciToGeodetic(pv.position, gmst);

  return {
    latitude: satellite.degreesLat(geo.latitude),
    longitude: satellite.degreesLong(geo.longitude),
    altitude: geo.height,
    eci: pv.position,
    velocity: pv.velocity
  };
};

module.exports = propagateOrbit;