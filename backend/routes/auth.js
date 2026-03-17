const express = require('express');
const router  = express.Router();
const { body, validationResult } = require('express-validator');
const ctrl    = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });
  next();
};

router.post('/register',
  [body('name').trim().notEmpty().withMessage('Name required'),
   body('phone').isMobilePhone('en-IN').withMessage('Valid Indian phone required'),
   body('password').isLength({ min: 6 }).withMessage('Password min 6 chars')],
  validate, ctrl.register
);
router.post('/login',              ctrl.login);
router.post('/refresh',            ctrl.refreshToken);
router.post('/logout',             ctrl.logout);
router.get ('/me',      protect,   ctrl.getMe);
router.post('/forgot-password',    ctrl.forgotPassword);
router.put ('/reset-password/:token', ctrl.resetPassword);
router.put ('/change-password', protect, ctrl.changePassword);

module.exports = router;
