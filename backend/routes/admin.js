const express  = require('express');
const router   = express.Router();
const User     = require('../models/User');
const Mechanic = require('../models/Mechanic');
const Booking  = require('../models/Booking');
const { protect, authorize } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

router.use(protect, authorize('admin'));

/* ── Platform Stats ──────────────────────────────────────────── */
router.get('/stats', async (req, res, next) => {
  try {
    const [users, mechanics, bookings, revenueAgg] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Mechanic.countDocuments({ approvalStatus: 'approved' }),
      Booking.countDocuments(),
      Booking.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$finalCost' } } }]),
    ]);
    const pending = await Mechanic.countDocuments({ approvalStatus: 'pending' });
    res.json({ success: true, stats: { users, mechanics, bookings, revenue: revenueAgg[0]?.total || 0, pendingMechanics: pending } });
  } catch (err) { next(err); }
});

/* ── Users ───────────────────────────────────────────────────── */
router.get('/users', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role } = req.query;
    const filter = role ? { role } : {};
    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).limit(limit * 1).skip((page - 1) * limit),
      User.countDocuments(filter),
    ]);
    res.json({ success: true, count: users.length, total, users });
  } catch (err) { next(err); }
});

router.patch('/users/:id/ban', async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isBanned: true, banReason: req.body.reason }, { new: true });
    res.json({ success: true, user });
  } catch (err) { next(err); }
});

/* ── Mechanic Approvals ──────────────────────────────────────── */
router.get('/mechanics/pending', async (req, res, next) => {
  try {
    const mechanics = await Mechanic.find({ approvalStatus: 'pending' }).populate('user', 'name phone email');
    res.json({ success: true, count: mechanics.length, mechanics });
  } catch (err) { next(err); }
});

router.patch('/mechanics/:id/approve', async (req, res, next) => {
  try {
    const mechanic = await Mechanic.findByIdAndUpdate(req.params.id,
      { approvalStatus: 'approved', isVerified: true }, { new: true });
    if (!mechanic) return next(new AppError('Mechanic not found', 404));
    res.json({ success: true, mechanic });
  } catch (err) { next(err); }
});

router.patch('/mechanics/:id/reject', async (req, res, next) => {
  try {
    const mechanic = await Mechanic.findByIdAndUpdate(req.params.id,
      { approvalStatus: 'rejected', rejectionReason: req.body.reason }, { new: true });
    res.json({ success: true, mechanic });
  } catch (err) { next(err); }
});

/* ── All Bookings ────────────────────────────────────────────── */
router.get('/bookings', async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate('user',    'name phone')
        .populate('mechanic','businessName rating')
        .sort({ createdAt: -1 }).limit(limit * 1).skip((page - 1) * limit),
      Booking.countDocuments(filter),
    ]);
    res.json({ success: true, count: bookings.length, total, bookings });
  } catch (err) { next(err); }
});

/* ── Revenue Analytics ───────────────────────────────────────── */
router.get('/analytics/revenue', async (req, res, next) => {
  try {
    const monthly = await Booking.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, revenue: { $sum: '$finalCost' }, count: { $sum: 1 } } },
      { $sort:  { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]);
    res.json({ success: true, monthly });
  } catch (err) { next(err); }
});

module.exports = router;
