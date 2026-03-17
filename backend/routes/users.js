const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get   ('/profile',              ctrl.getProfile);
router.patch ('/profile',              ctrl.updateProfile);
router.post  ('/vehicles',             ctrl.addVehicle);
router.delete('/vehicles/:vehicleId',  ctrl.removeVehicle);
router.post  ('/addresses',            ctrl.addAddress);
router.patch ('/fcm-token',            ctrl.updateFCMToken);

module.exports = router;
