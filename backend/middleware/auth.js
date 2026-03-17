const jwt      = require('jsonwebtoken');
const User     = require('../models/User');
const { AppError } = require('./errorHandler');

const protect = async (req, res, next) => {
  try {
    let token = req.headers.authorization?.startsWith('Bearer')
      ? req.headers.authorization.split(' ')[1]
      : req.cookies?.accessToken;

    if (!token) return next(new AppError('Authentication required', 401));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user    = await User.findById(decoded.id);
    if (!user)         return next(new AppError('User no longer exists', 401));
    if (user.isBanned) return next(new AppError('Account suspended', 403));

    req.user = user;
    next();
  } catch (err) { next(err); }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return next(new AppError(`Role '${req.user.role}' not authorized`, 403));
  next();
};

const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id);
    }
  } catch { /* silent */ }
  next();
};

module.exports = { protect, authorize, optionalAuth };
