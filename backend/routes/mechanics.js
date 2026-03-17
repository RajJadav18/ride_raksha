const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/mechanicController');
const { protect, authorize } = require('../middleware/auth');

router.get ('/',             ctrl.getAllMechanics);
router.get ('/:id',          ctrl.getMechanic);
router.post('/register', protect, ctrl.registerMechanic);
router.patch('/me',      protect, authorize('mechanic'), ctrl.updateMyProfile);
router.patch('/availability', protect, authorize('mechanic'), ctrl.setAvailability);
router.get  ('/me/stats',    protect, authorize('mechanic'), ctrl.getMyStats);

module.exports = router;
