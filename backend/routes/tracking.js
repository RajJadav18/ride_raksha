const express  = require('express');
const router   = express.Router();
const Booking  = require('../models/Booking');
const Mechanic = require('../models/Mechanic');
const { protect }  = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

router.use(protect);

router.get('/booking/:id', async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .select('status serviceLocation mechanic timeline startedAt')
      .populate('mechanic', 'location isOnline lastActiveAt user');

    if (!booking) return next(new AppError('Booking not found', 404));

    res.json({
      success:  true,
      tracking: {
        status:           booking.status,
        serviceLocation:  booking.serviceLocation,
        mechanicLocation: booking.mechanic?.location,
        mechanicOnline:   booking.mechanic?.isOnline,
        timeline:         booking.timeline,
        startedAt:        booking.startedAt,
      },
    });
  } catch (err) { next(err); }
});

// Mechanic updates their live location
router.post('/update-location', async (req, res, next) => {
  try {
    const { latitude, longitude, bookingId } = req.body;
    await Mechanic.findOneAndUpdate(
      { user: req.user.id },
      { location: { type: 'Point', coordinates: [longitude, latitude] }, lastActiveAt: new Date() }
    );

    const { emitToBooking } = require('../sockets/socketManager');
    if (bookingId) {
      emitToBooking(bookingId, 'mechanic:locationUpdated', { latitude, longitude, timestamp: new Date() });
    }

    res.json({ success: true, message: 'Location updated' });
  } catch (err) { next(err); }
});

module.exports = router;
