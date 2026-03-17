const mongoose = require('mongoose');

const mechanicSchema = new mongoose.Schema({
  user:          { type:mongoose.Schema.Types.ObjectId, ref:'User', required:true, unique:true },
  businessName:  { type:String, trim:true },
  bio:           { type:String, maxlength:600 },
  profileImage:  String,
  galleryImages: [String],
  serviceVideos: [{ title:String, url:String, thumbnail:String }],

  specializations: [{ type:String, enum:['engine','oil_change','tyres','battery','ac','brakes','suspension','electrical','bodywork','towing','diagnostics','general','ev_specialist'] }],
  vehicleTypes:    [{ type:String, enum:['car','two_wheeler','truck','van','other'] }],

  certifications: [{
    name:String, issuedBy:String, issuedAt:Date, expiresAt:Date, documentUrl:String, isVerified:{ type:Boolean, default:false },
  }],
  aadhaarVerified: { type:Boolean, default:false },
  gstNumber:       String,

  location: {
    type:        { type:String, default:'Point' },
    coordinates: { type:[Number], default:[0,0] },
    address:     String, city:String, state:String, pincode:String,
  },

  isAvailable:    { type:Boolean, default:false },
  isOnline:       { type:Boolean, default:false },
  isVerified:     { type:Boolean, default:false },
  isActive:       { type:Boolean, default:true  },
  approvalStatus: { type:String, enum:['pending','approved','rejected','suspended'], default:'pending' },

  hourlyRate:        { type:Number, default:300 },
  emergencyRate:     { type:Number, default:500 },
  minimumCharge:     { type:Number, default:200 },
  travelChargePerKm: { type:Number, default:10  },

  rating:          { type:Number, default:0, min:0, max:5 },
  totalRatings:    { type:Number, default:0 },
  totalBookings:   { type:Number, default:0 },
  completedJobs:   { type:Number, default:0 },
  totalEarnings:   { type:Number, default:0 },
  pendingPayout:   { type:Number, default:0 },
  avgResponseTime: { type:Number, default:30 },

  is24x7:          { type:Boolean, default:false },
  fcmToken:        { type:String, select:false },
  lastActiveAt:    Date,
}, { timestamps:true });

mechanicSchema.index({ location:'2dsphere' });
mechanicSchema.index({ isAvailable:1, isVerified:1, approvalStatus:1 });
mechanicSchema.index({ rating:-1 });

module.exports = mongoose.model('Mechanic', mechanicSchema);
