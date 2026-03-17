const cloudinary = require('cloudinary').v2;
const { logger } = require('../utils/logger');

const configureCloudinary = () => {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    logger.warn('Cloudinary not configured — media uploads disabled');
    return;
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:    process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure:     true,
  });
  logger.info('✅ Cloudinary configured');
};

const deleteMedia = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    logger.error('Cloudinary delete failed:', err.message);
  }
};

module.exports = { cloudinary, configureCloudinary, deleteMedia };
