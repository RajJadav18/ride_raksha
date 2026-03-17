const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const crypto   = require('crypto');

const vehicleSchema = new mongoose.Schema({
  type:         { type:String, enum:['car','two_wheeler','truck','van','other'], required:true },
  make:         { type:String, required:true, trim:true },
  model:        { type:String, required:true, trim:true },
  year:         { type:Number, min:1980 },
  licensePlate: { type:String, required:true, uppercase:true, trim:true },
  color:        String,
  fuelType:     { type:String, enum:['petrol','diesel','electric','cng','hybrid'] },
  imageUrl:     String,
  isDefault:    { type:Boolean, default:false },
  nextServiceDue: Date,
}, { _id:true, timestamps:true });

const rewardsSchema = new mongoose.Schema({
  points:        { type:Number, default:0 },
  totalEarned:   { type:Number, default:0 },
  totalRedeemed: { type:Number, default:0 },
  level:         { type:String, enum:['Bronze','Silver','Gold','Platinum','Diamond'], default:'Bronze' },
  streakDays:    { type:Number, default:0 },
  badges:        [{ name:String, icon:String, earnedAt:{ type:Date, default:Date.now } }],
});

const subscriptionSchema = new mongoose.Schema({
  plan:      { type:String, enum:['free','silver','gold','platinum'], default:'free' },
  startDate: Date,
  endDate:   Date,
  isActive:  { type:Boolean, default:false },
  autoRenew: { type:Boolean, default:false },
});

const userSchema = new mongoose.Schema({
  name:     { type:String, required:[true,'Name required'], trim:true, maxlength:50 },
  phone:    { type:String, required:[true,'Phone required'], unique:true, match:[/^[6-9]\d{9}$/,'Invalid phone'] },
  email:    { type:String, unique:true, sparse:true, lowercase:true, trim:true },
  password: { type:String, minlength:6, select:false },
  avatar:   String,
  role:     { type:String, enum:['user','mechanic','admin'], default:'user' },

  isVerified:  { type:Boolean, default:false },
  isActive:    { type:Boolean, default:true  },
  isBanned:    { type:Boolean, default:false },
  banReason:   String,

  fcmToken:            { type:String, select:false },
  phoneOtp:            { type:String, select:false },
  phoneOtpExpiry:      { type:Date,   select:false },
  passwordResetToken:  { type:String, select:false },
  passwordResetExpiry: { type:Date,   select:false },

  language:     { type:String, default:'en' },
  vehicles:     [vehicleSchema],
  rewards:      { type:rewardsSchema, default:() => ({}) },
  subscription: { type:subscriptionSchema, default:() => ({}) },
  emergencyContacts: [{ name:String, phone:String, relation:String }],

  totalBookings:     { type:Number, default:0 },
  completedBookings: { type:Number, default:0 },
  totalSpent:        { type:Number, default:0 },
  referralCode:      { type:String, unique:true },
  referredBy:        { type:mongoose.Schema.Types.ObjectId, ref:'User' },
  lastLoginAt:       Date,
}, { timestamps:true });

userSchema.index({ phone:1 });
userSchema.index({ email:1 });
userSchema.index({ referralCode:1 });

userSchema.pre('save', async function(next) {
  if (this.isModified('password') && this.password)
    this.password = await bcrypt.hash(this.password, 12);
  if (!this.referralCode)
    this.referralCode = 'RR' + crypto.randomBytes(3).toString('hex').toUpperCase();
  next();
});

userSchema.methods.comparePassword = function(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.generatePasswordResetToken = function() {
  const token = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken  = crypto.createHash('sha256').update(token).digest('hex');
  this.passwordResetExpiry = Date.now() + 10 * 60 * 1000;
  return token;
};

userSchema.methods.toPublic = function() {
  const obj = this.toObject();
  delete obj.password; delete obj.fcmToken;
  delete obj.phoneOtp; delete obj.passwordResetToken;
  return obj;
};

userSchema.methods.updateRewardLevel = function() {
  const pts = this.rewards.points;
  if      (pts >= 10000) this.rewards.level = 'Diamond';
  else if (pts >= 6000)  this.rewards.level = 'Platinum';
  else if (pts >= 3000)  this.rewards.level = 'Gold';
  else if (pts >= 1000)  this.rewards.level = 'Silver';
  else                   this.rewards.level = 'Bronze';
};

module.exports = mongoose.model('User', userSchema);
