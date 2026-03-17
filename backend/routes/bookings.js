const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .post(ctrl.createBooking)
  .get (ctrl.getMyBookings);

router.route('/:id')
  .get   (ctrl.getBooking)
  .delete(ctrl.cancelBooking);

router.patch('/:id/accept', authorize('mechanic'), ctrl.acceptBooking);
router.patch('/:id/status', ctrl.updateStatus);
router.get  ('/mechanic/list', authorize('mechanic'), ctrl.getMechanicBookings);

module.exports = router;
