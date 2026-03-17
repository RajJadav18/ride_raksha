/* ──────────────────────────────────────────────────────────────
   This file is intentionally split — each router is in its own
   module. Place each block in the file named in the comment.
────────────────────────────────────────────────────────────── */

// ── REWARDS (/api/v1/rewards) ──────────────────────────────────
const express      = require('express');
const User         = require('../models/User');
const { protect }  = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

const rewardsRouter = express.Router();
rewardsRouter.use(protect);

rewardsRouter.get('/my', async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('rewards');
    res.json({ success: true, rewards: user.rewards });
  } catch (err) { next(err); }
});

rewardsRouter.post('/redeem', async (req, res, next) => {
  try {
    const { points } = req.body;
    const user = await User.findById(req.user.id);
    if (user.rewards.points < points) return next(new AppError('Insufficient points', 400));
    user.rewards.points       -= points;
    user.rewards.totalRedeemed = (user.rewards.totalRedeemed || 0) + points;
    await user.save();
    res.json({ success: true, message: `${points} points redeemed!`, rewards: user.rewards });
  } catch (err) { next(err); }
});

rewardsRouter.get('/leaderboard', async (req, res, next) => {
  try {
    const users = await User.find({ 'rewards.points': { $gt: 0 } })
      .select('name avatar rewards.points rewards.level')
      .sort({ 'rewards.points': -1 }).limit(20);
    res.json({ success: true, leaderboard: users });
  } catch (err) { next(err); }
});

module.exports = rewardsRouter;
