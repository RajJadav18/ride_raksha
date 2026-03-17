const express  = require('express');
const router   = express.Router();
const User     = require('../models/User');
const { protect }  = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

const PLANS = {
  free:     { price: 0,   features: ['3_bookings_monthly','standard_matching','email_support']                                            },
  silver:   { price: 199, features: ['unlimited_bookings','priority_matching','247_support','10pct_discount','emergency_sos']              },
  gold:     { price: 499, features: ['everything_silver','free_diagnostics','vip_concierge','20pct_discount','blockchain_access','family'] },
  platinum: { price: 999, features: ['everything_gold','dedicated_mechanic','25pct_discount','surge_immunity','zero_platform_fee']         },
};

router.get('/plans', (req, res) => res.json({ success: true, plans: PLANS }));

router.get('/my', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('subscription');
    res.json({ success: true, subscription: user.subscription });
  } catch (err) { next(err); }
});

router.post('/subscribe', protect, async (req, res, next) => {
  try {
    const { plan } = req.body;
    if (!PLANS[plan]) return next(new AppError('Invalid plan', 400));
    const now  = new Date();
    const end  = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    await User.findByIdAndUpdate(req.user.id, {
      subscription: { plan, isActive: true, startDate: now, endDate: end, autoRenew: true },
    });
    res.json({ success: true, message: `${plan} plan activated!`, plan: PLANS[plan] });
  } catch (err) { next(err); }
});

router.post('/cancel', protect, async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { 'subscription.autoRenew': false });
    res.json({ success: true, message: 'Auto-renewal cancelled. Plan active until end date.' });
  } catch (err) { next(err); }
});

module.exports = router;
