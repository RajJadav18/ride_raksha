const crypto  = require('crypto');
const Booking = require('../models/Booking');
const { AppError } = require('../middleware/errorHandler');
const { logger }   = require('../utils/logger');

/* Razorpay is optional — gracefully degrade if key not set */
let razorpay = null;
try {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    const Razorpay = require('razorpay');
    razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  }
} catch { logger.warn('Razorpay not configured'); }

/* ── Create Razorpay Order ───────────────────────────────────── */
exports.createOrder = async (req, res, next) => {
  try {
    const { amount, bookingId, currency = 'INR' } = req.body;
    if (!amount || amount < 1) return next(new AppError('Invalid amount', 400));

    if (!razorpay) {
      // Return mock for dev/testing
      return res.json({
        success:  true,
        orderId:  'order_mock_' + Date.now(),
        amount:   amount * 100,
        currency,
        key:      process.env.RAZORPAY_KEY_ID || 'rzp_test_mock',
        bookingId,
      });
    }

    const order = await razorpay.orders.create({
      amount:   amount * 100,
      currency,
      receipt:  bookingId || `rcpt_${Date.now()}`,
      notes:    { bookingId, userId: req.user.id },
    });

    res.json({ success: true, orderId: order.id, amount: order.amount, currency, key: process.env.RAZORPAY_KEY_ID });
  } catch (err) { next(err); }
};

/* ── Verify Razorpay Payment ─────────────────────────────────── */
exports.verifyPayment = async (req, res, next) => {
  try {
    const { orderId, paymentId, signature, bookingId } = req.body;

    if (razorpay && process.env.RAZORPAY_KEY_SECRET) {
      const expected = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');

      if (expected !== signature)
        return next(new AppError('Payment verification failed — invalid signature', 400));
    }

    await Booking.findByIdAndUpdate(bookingId, {
      paymentStatus: 'paid',
      paymentId,
      paymentMethod: 'card',
      paidAt:        new Date(),
    });

    logger.info(`Payment verified: ${paymentId} for booking ${bookingId}`);
    res.json({ success: true, message: 'Payment verified successfully' });
  } catch (err) { next(err); }
};

/* ── Webhook Handler ─────────────────────────────────────────── */
exports.webhook = async (req, res, next) => {
  try {
    const sig  = req.headers['x-razorpay-signature'];
    const body = JSON.stringify(req.body);
    const hash = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || '')
      .update(body).digest('hex');

    if (sig && sig !== hash) return res.status(400).json({ error: 'Invalid signature' });

    const { event, payload } = req.body;
    if (event === 'payment.captured') {
      const bookingId = payload.payment?.entity?.notes?.bookingId;
      if (bookingId) await Booking.findByIdAndUpdate(bookingId, { paymentStatus: 'paid', paidAt: new Date() });
    }

    res.json({ received: true });
  } catch (err) { next(err); }
};
