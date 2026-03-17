const { validationResult, body, param, query } = require('express-validator');
const { AppError } = require('./errorHandler');

/* ── Run validation and throw on error ───────────────────────── */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map(e => e.msg).join('. ');
    return next(new AppError(messages, 422));
  }
  next();
};

/* ── Common validation chains ────────────────────────────────── */
const validators = {
  phone:    body('phone').isMobilePhone('en-IN').withMessage('Valid Indian mobile number required'),
  email:    body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required'),
  password: body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  name:     body('name').trim().notEmpty().isLength({ max: 50 }).withMessage('Name is required (max 50 chars)'),
  lat:      body('latitude').isFloat({ min: -90,  max: 90  }).withMessage('Valid latitude required'),
  lng:      body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
  mongoId:  param('id').isMongoId().withMessage('Invalid ID format'),
  rating:   body('rating').isFloat({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
};

module.exports = { validate, validators, body, param, query };
