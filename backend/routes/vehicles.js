const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get   ('/',             ctrl.getProfile);     // returns user with vehicles
router.post  ('/',             ctrl.addVehicle);
router.delete('/:vehicleId',   ctrl.removeVehicle);

module.exports = router;
