const Mechanic = require('../models/Mechanic');
const User     = require('../models/User');
const { AppError } = require('../middleware/errorHandler');

exports.getAllMechanics = async (req, res, next) => {
  try {
    const { lat, lng, radius = 15000, service, page = 1, limit = 20 } = req.query;
    const filter = { isVerified: true, approvalStatus: 'approved', isActive: true };
    if (service) filter.specializations = service;
    if (lat && lng) {
      filter.location = { $near: { $geometry: { type:'Point', coordinates:[parseFloat(lng), parseFloat(lat)] }, $maxDistance: parseInt(radius) } };
    }
    const mechanics = await Mechanic.find(filter)
      .populate('user','name phone avatar')
      .limit(limit * 1).skip((page - 1) * limit)
      .sort({ rating: -1, completedJobs: -1 });
    res.json({ success: true, count: mechanics.length, mechanics });
  } catch (err) { next(err); }
};

exports.getMechanic = async (req, res, next) => {
  try {
    const m = await Mechanic.findById(req.params.id).populate('user','name phone avatar');
    if (!m) return next(new AppError('Mechanic not found', 404));
    res.json({ success: true, mechanic: m });
  } catch (err) { next(err); }
};

exports.registerMechanic = async (req, res, next) => {
  try {
    if (await Mechanic.findOne({ user: req.user.id }))
      return next(new AppError('Mechanic profile already exists', 409));
    const mechanic = await Mechanic.create({ ...req.body, user: req.user.id });
    await User.findByIdAndUpdate(req.user.id, { role: 'mechanic' });
    res.status(201).json({ success: true, mechanic });
  } catch (err) { next(err); }
};

exports.updateMyProfile = async (req, res, next) => {
  try {
    const allowed = ['businessName','bio','specializations','vehicleTypes','hourlyRate','emergencyRate','is24x7','location'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    const m = await Mechanic.findOneAndUpdate({ user: req.user.id }, updates, { new: true, runValidators: true });
    res.json({ success: true, mechanic: m });
  } catch (err) { next(err); }
};

exports.setAvailability = async (req, res, next) => {
  try {
    const { isAvailable, isOnline, latitude, longitude } = req.body;
    const update = { isAvailable, isOnline, lastActiveAt: new Date() };
    if (latitude && longitude) update.location = { type:'Point', coordinates:[longitude, latitude] };
    const m = await Mechanic.findOneAndUpdate({ user: req.user.id }, update, { new: true });
    res.json({ success: true, mechanic: m });
  } catch (err) { next(err); }
};

exports.getMyStats = async (req, res, next) => {
  try {
    const m = await Mechanic.findOne({ user: req.user.id })
      .select('rating totalRatings completedJobs totalEarnings pendingPayout avgResponseTime');
    if (!m) return next(new AppError('Mechanic not found', 404));
    res.json({ success: true, stats: m });
  } catch (err) { next(err); }
};
