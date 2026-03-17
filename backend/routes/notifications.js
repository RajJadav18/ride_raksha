const express       = require('express');
const router        = express.Router();
const Notification  = require('../models/Notification');
const { protect }   = require('../middleware/auth');

router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const notifs = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50);
    const unread = await Notification.countDocuments({ user: req.user.id, isRead: false });
    res.json({ success: true, count: notifs.length, unread, notifications: notifs });
  } catch (err) { next(err); }
});

router.patch('/read-all', async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user.id, isRead: false }, { isRead: true, readAt: new Date() });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) { next(err); }
});

router.patch('/:id/read', async (req, res, next) => {
  try {
    await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, { isRead: true, readAt: new Date() });
    res.json({ success: true });
  } catch (err) { next(err); }
});

router.delete('/clear', async (req, res, next) => {
  try {
    await Notification.deleteMany({ user: req.user.id, isRead: true });
    res.json({ success: true, message: 'Read notifications cleared' });
  } catch (err) { next(err); }
});

module.exports = router;
