const calculateDistance = (v1, v2) => {
  const dx = v1.x - v2.x;
  const dy = v1.y - v2.y;
  const dz = v1.z - v2.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
};

const calculateRelativeVelocity = calculateDistance;

module.exports = {
  calculateDistance,
  calculateRelativeVelocity
};