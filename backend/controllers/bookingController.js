const Booking  = require('../models/Booking');
const Mechanic = require('../models/Mechanic');
const User     = require('../models/User');
const Notification = require('../models/Notification');
const { AppError }           = require('../middleware/errorHandler');
const { emitToUser, emitToBooking } = require('../sockets/socketManager');
const { findNearbyMechanics }= require('../utils/geoUtils');
const { logger }             = require('../utils/logger');

/* ── Create Booking ──────────────────────────────────────────── */
exports.createBooking = async (req, res, next) => {
  try {
    const { serviceType, serviceDescription, isEmergency, latitude, longitude, address, scheduledAt, vehicleId } = req.body;

    const nearby = await findNearbyMechanics(latitude, longitude, isEmergency ? 25000 : 15000, serviceType);

    const booking = await Booking.create({
      user: req.user.id, vehicle: vehicleId,
      serviceType, serviceDescription,
      isEmergency: !!isEmergency,
      priority:    isEmergency ? 'urgent' : 'normal',
      scheduledAt: scheduledAt || null,
      serviceLocation: { latitude, longitude, address },
      status: nearby.length ? 'searching' : 'no_mechanic',
    });

    // Notify each nearby mechanic via socket
    nearby.forEach(m => {
      emitToUser(m.user._id.toString(), 'booking:newRequest', {
        bookingId: booking._id, bookingCode: booking.bookingId,
        serviceType, isEmergency, location: { latitude, longitude, address },
        estimatedDistance: Math.round(m.distance / 1000 * 10) / 10,
      });
    });

    // Create notification for user
    await Notification.create({
      user:    req.user.id,
      title:   'Booking Created',
      message: `Your ${serviceType.replace('_', ' ')} booking #${booking.bookingId} is searching for a mechanic.`,
      type:    'booking',
    });

    await User.findByIdAndUpdate(req.user.id, { $inc: { totalBookings: 1 } });
    await booking.populate('user', 'name phone avatar');

    logger.info(`Booking ${booking.bookingId} created by ${req.user.id}`);
    res.status(201).json({ success: true, booking });
  } catch (err) { next(err); }
};

/* ── Get My Bookings ─────────────────────────────────────────── */
exports.getMyBookings = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const filter = { user: req.user.id };
    if (status) filter.status = status;

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate('mechanic', 'user businessName profileImage rating')
        .sort({ createdAt: -1 })
        .limit(limit * 1).skip((page - 1) * limit),
      Booking.countDocuments(filter),
    ]);

    res.json({ success: true, count: bookings.length, total, pages: Math.ceil(total / limit), bookings });
  } catch (err) { next(err); }
};

/* ── Get Single Booking ──────────────────────────────────────── */
exports.getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user',    'name phone avatar')
      .populate('mechanic','user businessName profileImage rating location');
    if (!booking) return next(new AppError('Booking not found', 404));
    if (booking.user._id.toString() !== req.user.id && req.user.role !== 'admin')
      return next(new AppError('Not authorized', 403));
    res.json({ success: true, booking });
  } catch (err) { next(err); }
};

/* ── Accept Booking (Mechanic) ───────────────────────────────── */
exports.acceptBooking = async (req, res, next) => {
  try {
    const mechanic = await Mechanic.findOne({ user: req.user.id });
    if (!mechanic) return next(new AppError('Mechanic profile not found', 404));

    const booking = await Booking.findById(req.params.id);
    if (!booking)                         return next(new AppError('Booking not found', 404));
    if (booking.status !== 'searching')   return next(new AppError('Booking no longer available', 400));

    booking.mechanic      = mechanic._id;
    booking.status        = 'accepted';
    booking.estimatedCost = req.body.estimatedCost;
    await booking.save();

    emitToUser(booking.user.toString(), 'booking:accepted', {
      bookingId: booking._id,
      mechanic:  { id: mechanic._id, name: mechanic.businessName, rating: mechanic.rating },
      eta: req.body.eta || '15 min',
    });

    await Notification.create({
      user:    booking.user,
      title:   'Mechanic Found! 🔧',
      message: `${mechanic.businessName} accepted your booking #${booking.bookingId}. ETA: ${req.body.eta || '15 min'}`,
      type:    'booking',
    });

    res.json({ success: true, booking });
  } catch (err) { next(err); }
};

/* ── Update Booking Status ───────────────────────────────────── */
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return next(new AppError('Booking not found', 404));

    const transitions = { accepted:['en_route','cancelled'], en_route:['arrived','cancelled'], arrived:['in_progress'], in_progress:['completed','cancelled'] };
    if (transitions[booking.status] && !transitions[booking.status].includes(status))
      return next(new AppError(`Cannot go from ${booking.status} → ${status}`, 400));

    if (status === 'in_progress') booking.startedAt  = new Date();
    if (status === 'completed') {
      booking.completedAt = new Date();
      const pts = Math.round((booking.finalCost || 500) / 10);
      booking.pointsEarned = pts;
      const commission = (booking.finalCost || 0) * 0.15;
      booking.mechanicShare = (booking.finalCost || 0) - commission;
      booking.platformFee   = commission;
      await User.findByIdAndUpdate(booking.user, {
        $inc: { 'rewards.points': pts, 'rewards.totalEarned': pts, completedBookings: 1, totalSpent: booking.finalCost || 0 },
      });
      await Mechanic.findByIdAndUpdate(booking.mechanic, {
        $inc: { completedJobs: 1, totalEarnings: booking.mechanicShare || 0 },
      });
      await Notification.create({
        user:    booking.user,
        title:   'Service Complete ✅',
        message: `Your ${booking.serviceType.replace('_',' ')} is complete. You earned ${pts} reward points!`,
        type:    'reward',
      });
    }

    booking.status = status;
    if (note) booking.notes = note;
    await booking.save();

    emitToBooking(booking._id.toString(), 'booking:statusChanged', { status, note, timestamp: new Date() });
    emitToUser(booking.user.toString(), 'booking:statusChanged', { bookingId: booking._id, status, note });

    res.json({ success: true, booking });
  } catch (err) { next(err); }
};

/* ── Cancel Booking ──────────────────────────────────────────── */
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return next(new AppError('Booking not found', 404));
    if (!['pending','searching','accepted'].includes(booking.status))
      return next(new AppError('Cannot cancel at this stage', 400));

    booking.status       = 'cancelled';
    booking.cancelReason = req.body.reason;
    booking.cancelledBy  = req.user.role;
    await booking.save();

    emitToUser(booking.user.toString(), 'booking:cancelled', { bookingId: booking._id, reason: req.body.reason });
    if (booking.mechanic)
      emitToUser(booking.mechanic.toString(), 'booking:cancelled', { bookingId: booking._id });

    res.json({ success: true, message: 'Booking cancelled' });
  } catch (err) { next(err); }
};

/* ── Get Mechanic Bookings ───────────────────────────────────── */
exports.getMechanicBookings = async (req, res, next) => {
  try {
    const mechanic = await Mechanic.findOne({ user: req.user.id });
    if (!mechanic) return next(new AppError('Mechanic profile not found', 404));
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { mechanic: mechanic._id };
    if (status) filter.status = status;
    const bookings = await Booking.find(filter)
      .populate('user', 'name phone avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1).skip((page - 1) * limit);
    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) { next(err); }
};
