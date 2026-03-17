const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingId: { type:String, unique:true, default:() => 'BK' + Date.now().toString(36).toUpperCase() },
  user:      { type:mongoose.Schema.Types.ObjectId, ref:'User',    required:true },
  mechanic:  { type:mongoose.Schema.Types.ObjectId, ref:'Mechanic' },
  vehicle:   { type:mongoose.Schema.Types.ObjectId },

  serviceType: { type:String, required:true, enum:['oil_change','tyres','battery','engine','ac','brakes','suspension','electrical','bodywork','towing','diagnostics','general','emergency'] },
  serviceDescription: String,
  isEmergency: { type:Boolean, default:false },
  priority:    { type:String, enum:['normal','high','urgent'], default:'normal' },
  scheduledAt: Date,

  serviceLocation: { latitude:{type:Number,required:true}, longitude:{type:Number,required:true}, address:String, landmark:String },

  status: { type:String, enum:['pending','searching','accepted','en_route','arrived','in_progress','completed','cancelled','no_mechanic'], default:'pending' },
  timeline: [{ status:String, timestamp:{ type:Date, default:Date.now }, note:String }],
  cancelReason: String,
  cancelledBy:  String,

  beforePhotos: [String],
  afterPhotos:  [String],
  issueVideos:  [String],

  estimatedCost:   Number,
  laborCost:       Number,
  partsCost:       Number,
  travelCost:      Number,
  surgeMultiplier: { type:Number, default:1 },
  discount:        { type:Number, default:0 },
  finalCost:       Number,
  parts: [{ name:String, quantity:{type:Number,default:1}, unitCost:Number, total:Number }],

  paymentStatus: { type:String, enum:['pending','paid','refunded','failed'], default:'pending' },
  paymentMethod: { type:String, enum:['upi','card','wallet','cash'] },
  paymentId:     String,
  paidAt:        Date,

  mechanicShare: Number,
  platformFee:   Number,
  pointsEarned:  { type:Number, default:0 },

  startedAt:   Date,
  completedAt: Date,
  notes:       String,
}, { timestamps:true });

bookingSchema.index({ user:1, createdAt:-1 });
bookingSchema.index({ mechanic:1, status:1 });
bookingSchema.index({ bookingId:1 });

bookingSchema.pre('save', function(next) {
  if (this.isModified('status'))
    this.timeline.push({ status:this.status, timestamp:new Date() });
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
