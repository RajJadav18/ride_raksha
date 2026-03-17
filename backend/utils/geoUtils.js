const Mechanic = require('../models/Mechanic');

/**
 * Find nearby mechanics within a radius
 * @param {number} lat  - User latitude
 * @param {number} lng  - User longitude
 * @param {number} maxDistance - Max distance in metres (default 15km)
 * @param {string} serviceType - Filter by specialization
 * @returns {Array} Array of nearby mechanic docs with distance
 */
const findNearbyMechanics = async (lat, lng, maxDistance = 15000, serviceType = null) => {
  const query = {
    isAvailable:    true,
    isVerified:     true,
    approvalStatus: 'approved',
    isActive:       true,
    location: {
      $near: {
        $geometry:    { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
        $maxDistance: maxDistance,
      },
    },
  };

  if (serviceType) {
    // Map serviceType slug to specialization
    const specMap = {
      oil_change: 'oil_change', tyres: 'tyres', battery: 'battery',
      engine: 'engine', ac: 'ac', brakes: 'brakes', emergency: 'general',
      electrical: 'electrical', towing: 'towing',
    };
    const spec = specMap[serviceType];
    if (spec) query.specializations = spec;
  }

  const mechanics = await Mechanic.find(query)
    .populate('user', 'name phone avatar fcmToken')
    .limit(10)
    .lean();

  // Attach distance (approximate)
  return mechanics.map(m => ({
    ...m,
    distance: getDistanceMetres(lat, lng, m.location.coordinates[1], m.location.coordinates[0]),
  }));
};

/**
 * Haversine formula — distance in metres between two lat/lng points
 */
const getDistanceMetres = (lat1, lon1, lat2, lon2) => {
  const R    = 6371000;
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a    = Math.sin(dLat/2) ** 2 +
               Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon/2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const deg2rad = (deg) => deg * (Math.PI / 180);

module.exports = { findNearbyMechanics, getDistanceMetres };
