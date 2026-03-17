const mongoose = require('mongoose');
const { logger } = require('../utils/logger');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/rideraksha';
  try {
    const conn = await mongoose.connect(uri, {
      useNewUrlParser:    true,
      useUnifiedTopology: true,
      maxPoolSize:        10,
    });
    logger.info(`✅ MongoDB: ${conn.connection.host}`);
    mongoose.connection.on('error',        e  => logger.error('MongoDB error:', e));
    mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
  } catch (err) {
    logger.error('MongoDB connection failed:', err.message);
    throw err;
  }
};

module.exports = { connectDB };
