const { logger } = require('../utils/logger');

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode    = statusCode;
    this.status        = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.message    = err.message    || 'Internal Server Error';

  if (err.code === 11000) {
    const field    = Object.keys(err.keyValue)[0];
    err.message    = `${field.charAt(0).toUpperCase() + field.slice(1)} already registered`;
    err.statusCode = 409;
  }
  if (err.name === 'ValidationError') {
    err.message    = Object.values(err.errors).map(e => e.message).join('. ');
    err.statusCode = 422;
  }
  if (err.name === 'CastError') {
    err.message    = `Invalid ${err.path}: ${err.value}`;
    err.statusCode = 400;
  }
  if (err.name === 'JsonWebTokenError')  { err.message = 'Invalid token';         err.statusCode = 401; }
  if (err.name === 'TokenExpiredError')  { err.message = 'Token expired';          err.statusCode = 401; }

  if (process.env.NODE_ENV === 'development') {
    logger.error(`${err.statusCode} ${err.message}`, err);
    return res.status(err.statusCode).json({ success:false, message:err.message, stack:err.stack });
  }

  if (!err.isOperational) {
    logger.error('UNHANDLED ERROR:', err);
    return res.status(500).json({ success:false, message:'Something went wrong. Please try again.' });
  }

  res.status(err.statusCode).json({ success:false, message:err.message });
};

module.exports        = errorHandler;
module.exports.AppError = AppError;
