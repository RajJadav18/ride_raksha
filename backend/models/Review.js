const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  booking:  { type:mongoose.Schema.Types.ObjectId, ref:'Booking',  required:true },
  user:     { type:mongoose.Schema.Types.ObjectId, ref:'User',     required:true },
  mechanic: { type:mongoose.Schema.Types.ObjectId, ref:'Mechanic', required:true },
  rating:   { type:Number, required:true, min:1, max:5 },
  title:    { type:String, maxlength:100 },
  comment:  { type:String, maxlength:1000 },
  photos:   [String],
  aspects:  {
    punctuality:     { type:Number, min:1, max:5 },
    professionalism: { type:Number, min:1, max:5 },
    workQuality:     { type:Number, min:1, max:5 },
    pricing:         { type:Number, min:1, max:5 },
  },
  helpfulCount:    { type:Number, default:0 },
  ownerResponse:   String,
  ownerResponseAt: Date,
}, { timestamps:true });

reviewSchema.index({ mechanic:1, createdAt:-1 });

// Update mechanic rating after review
reviewSchema.post('save', async function() {
  const stats = await mongoose.model('Review').aggregate([
    { $match:{ mechanic:this.mechanic } },
    { $group:{ _id:'$mechanic', avg:{ $avg:'$rating' }, count:{ $sum:1 } } },
  ]);
  if (stats.length) {
    await mongoose.model('Mechanic').findByIdAndUpdate(this.mechanic, {
      rating:       Math.round(stats[0].avg * 10) / 10,
      totalRatings: stats[0].count,
    });
  }
});

module.exports = mongoose.model('Review', reviewSchema);
