const { Worker } = require("worker_threads");
const path = require("path");
const os = require("os");
const satellite = require("satellite.js");

/**
 * Legacy: Propagates a single orbit synchronously.
 * Use propagateAll for batches to improve performance.
 */
const propagateOrbit = (tle1, tle2) => {
  const satrec = satellite.twoline2satrec(tle1, tle2);
  const now = new Date();

  const pv = satellite.propagate(satrec, now);
  if (!pv || !pv.position) return null;

  const gmst = satellite.gstime(now);
  const geo = satellite.eciToGeodetic(pv.position, gmst);

  return {
    latitude: satellite.degreesLat(geo.latitude),
    longitude: satellite.degreesLong(geo.longitude),
    altitude: geo.height,
    eci: pv.position,
    velocity: pv.velocity,
  };
};

/**
 * Propagates an array of satellites in parallel using Worker Threads.
 */
const propagateAll = (satellites, timestamp = new Date()) => {
  return new Promise((resolve, reject) => {
    const numWorkers = Math.max(1, os.cpus().length - 1);
    const chunkSize = Math.ceil(satellites.length / numWorkers);
    const workers = [];
    let completed = 0;
    const finalResults = [];

    if (satellites.length === 0) return resolve([]);

    for (let i = 0; i < numWorkers; i++) {
        const start = i * chunkSize;
        const end = start + chunkSize;
        const chunk = satellites.slice(start, end);

        if (chunk.length === 0) {
            completed++;
            if (completed === numWorkers) resolve(finalResults);
            continue;
        }

        const worker = new Worker(path.join(__dirname, "propagation.worker.js"));
        workers.push(worker);

        worker.on("message", (results) => {
            finalResults.push(...results);
            worker.terminate();
            completed++;
            if (completed === numWorkers) {
                resolve(finalResults);
            }
        });

        worker.on("error", (err) => {
            console.error("Worker Error:", err);
            worker.terminate();
            completed++;
            if (completed === numWorkers) resolve(finalResults);
        });

        worker.postMessage({ satellites: chunk, timestamp });
    }
  });
};

module.exports = {
  propagateOrbit,
  propagateAll,
};