const crypto   = require('crypto');
const jwt      = require('jsonwebtoken');
const User     = require('../models/User');
const { sendEmail, emailTemplates } = require('../utils/email');
const { logger }   = require('../utils/logger');
const { AppError } = require('../middleware/errorHandler');

/* ── Token Helpers ───────────────────────────────────────────── */
const signAccess  = (id, role) => jwt.sign({ id, role }, process.env.JWT_SECRET,         { expiresIn: process.env.JWT_EXPIRE        || '7d'  });
const signRefresh = (id)       => jwt.sign({ id },       process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d' });

const sendTokens = (user, code, res) => {
  const accessToken  = signAccess(user._id, user.role);
  const refreshToken = signRefresh(user._id);
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge:   parseInt(process.env.JWT_COOKIE_EXPIRE || '7') * 24 * 60 * 60 * 1000,
  });
  res.status(code).json({ success: true, accessToken, user: user.toPublic() });
};

/* ── Register ────────────────────────────────────────────────── */
exports.register = async (req, res, next) => {
  try {
    const { name, phone, email, password, referralCode } = req.body;

    if (await User.findOne({ phone }))
      return next(new AppError('Phone number already registered', 409));

    const data = { name, phone, password };
    if (email) data.email = email;

    if (referralCode) {
      const referrer = await User.findOne({ referralCode });
      if (referrer) {
        data.referredBy = referrer._id;
        await User.findByIdAndUpdate(referrer._id, {
          $inc: { referralCount: 1, 'rewards.points': 100, 'rewards.totalEarned': 100 },
        });
      }
    }

    const user = await User.create(data);

    if (email) {
      const tpl = emailTemplates.welcome(name);
      sendEmail({ to: email, ...tpl }).catch(e => logger.warn('Welcome email failed:', e.message));
    }

    logger.info(`New user: ${user._id} (${phone})`);
    sendTokens(user, 201, res);
  } catch (err) { next(err); }
};

/* ── Login ───────────────────────────────────────────────────── */
exports.login = async (req, res, next) => {
  try {
    const { phone, email, password } = req.body;
    if ((!phone && !email) || !password) return next(new AppError('Provide credentials', 400));

    const user = await User.findOne(phone ? { phone } : { email }).select('+password');
    if (!user)          return next(new AppError('Invalid credentials', 401));
    if (user.isBanned)  return next(new AppError(`Account suspended: ${user.banReason}`, 403));
    if (!user.isActive) return next(new AppError('Account deactivated', 403));

    if (!(await user.comparePassword(password)))
      return next(new AppError('Invalid credentials', 401));

    user.lastLoginAt = new Date();
    user.lastLoginIP = req.ip;
    await user.save({ validateBeforeSave: false });

    logger.info(`Login: ${user._id}`);
    sendTokens(user, 200, res);
  } catch (err) { next(err); }
};

/* ── Refresh Token ───────────────────────────────────────────── */
exports.refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) return next(new AppError('Refresh token required', 401));
    const { id } = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user   = await User.findById(id);
    if (!user)   return next(new AppError('User not found', 401));
    res.json({ success: true, accessToken: signAccess(user._id, user.role) });
  } catch { next(new AppError('Invalid refresh token', 401)); }
};

/* ── Logout ──────────────────────────────────────────────────── */
exports.logout = (req, res) => {
  res.cookie('refreshToken', '', { httpOnly: true, expires: new Date(0) });
  res.json({ success: true, message: 'Logged out' });
};

/* ── Get Me ──────────────────────────────────────────────────── */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return next(new AppError('User not found', 404));
    res.json({ success: true, user: user.toPublic() });
  } catch (err) { next(err); }
};

/* ── Forgot Password ─────────────────────────────────────────── */
exports.forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return next(new AppError('No user with that email', 404));
    const token = user.generatePasswordResetToken();
    await user.save({ validateBeforeSave: false });
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
    const tpl = emailTemplates.passwordReset(resetUrl);
    await sendEmail({ to: user.email, ...tpl });
    res.json({ success: true, message: 'Password reset link sent' });
  } catch (err) { next(err); }
};

/* ── Reset Password ──────────────────────────────────────────── */
exports.resetPassword = async (req, res, next) => {
  try {
    const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user   = await User.findOne({ passwordResetToken: hashed, passwordResetExpiry: { $gt: Date.now() } });
    if (!user) return next(new AppError('Invalid or expired token', 400));
    user.password            = req.body.password;
    user.passwordResetToken  = undefined;
    user.passwordResetExpiry = undefined;
    await user.save();
    sendTokens(user, 200, res);
  } catch (err) { next(err); }
};

/* ── Change Password ─────────────────────────────────────────── */
exports.changePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('+password');
    if (!(await user.comparePassword(req.body.currentPassword)))
      return next(new AppError('Current password incorrect', 401));
    user.password = req.body.newPassword;
    await user.save();
    sendTokens(user, 200, res);
  } catch (err) { next(err); }
};
