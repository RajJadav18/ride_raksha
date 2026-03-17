const User = require('../models/User');
const { AppError } = require('../middleware/errorHandler');

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ success: true, user: user.toPublic() });
  } catch (err) { next(err); }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ['name','email','language','emergencyContacts'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
    res.json({ success: true, user: user.toPublic() });
  } catch (err) { next(err); }
};

exports.addVehicle = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (req.body.isDefault) user.vehicles.forEach(v => { v.isDefault = false; });
    user.vehicles.push(req.body);
    await user.save();
    res.status(201).json({ success: true, vehicles: user.vehicles });
  } catch (err) { next(err); }
};

exports.removeVehicle = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { $pull: { vehicles: { _id: req.params.vehicleId } } });
    res.json({ success: true, message: 'Vehicle removed' });
  } catch (err) { next(err); }
};

exports.addAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (req.body.isDefault) user.addresses.forEach(a => { a.isDefault = false; });
    user.addresses.push(req.body);
    await user.save();
    res.status(201).json({ success: true, addresses: user.addresses });
  } catch (err) { next(err); }
};

exports.updateFCMToken = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { fcmToken: req.body.fcmToken });
    res.json({ success: true, message: 'FCM token updated' });
  } catch (err) { next(err); }
};
