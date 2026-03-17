const express  = require('express');
const router   = express.Router();
const Review   = require('../models/Review');
const Booking  = require('../models/Booking');
const { protect }  = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

router.get('/mechanic/:mechanicId', async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const reviews = await Review.find({ mechanic: req.params.mechanicId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1).skip((page - 1) * limit);
    const total = await Review.countDocuments({ mechanic: req.params.mechanicId });
    res.json({ success: true, count: reviews.length, total, reviews });
  } catch (err) { next(err); }
});

router.post('/', protect, async (req, res, next) => {
  try {
    const { bookingId, mechanicId, rating, title, comment, aspects } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking)                       return next(new AppError('Booking not found', 404));
    if (booking.user.toString() !== req.user.id) return next(new AppError('Not authorized', 403));
    if (booking.status !== 'completed') return next(new AppError('Can only review completed bookings', 400));
    if (booking.isReviewed)             return next(new AppError('Already reviewed', 400));

    const review = await Review.create({ booking: bookingId, user: req.user.id, mechanic: mechanicId, rating, title, comment, aspects });
    await Booking.findByIdAndUpdate(bookingId, { isReviewed: true, review: review._id });
    res.status(201).json({ success: true, review });
  } catch (err) { next(err); }
});

router.patch('/:id/helpful', protect, async (req, res, next) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, { $inc: { helpfulCount: 1 } }, { new: true });
    res.json({ success: true, review });
  } catch (err) { next(err); }
});

module.exports = router;
