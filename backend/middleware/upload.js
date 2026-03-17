const multer     = require('multer');
const path       = require('path');
const { AppError } = require('./errorHandler');

/* ── Memory storage (for Cloudinary stream) ─────────────────── */
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp|mp4|mov/;
  const ext     = path.extname(file.originalname).toLowerCase().replace('.', '');
  const mime    = file.mimetype;

  if (allowed.test(ext) && (mime.startsWith('image/') || mime.startsWith('video/'))) {
    cb(null, true);
  } else {
    cb(new AppError('Only images (JPEG, PNG, WebP) and videos (MP4, MOV) allowed', 400), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize:  50 * 1024 * 1024,  // 50 MB
    files:     5,
  },
});

/* ── Cloudinary Upload Helper ────────────────────────────────── */
const uploadToCloudinary = async (buffer, options = {}) => {
  const cloudinary = require('cloudinary').v2;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:    process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'rideraksha', resource_type: 'auto', ...options },
      (err, result) => err ? reject(err) : resolve(result)
    );
    const { Readable } = require('stream');
    Readable.from(buffer).pipe(stream);
  });
};

module.exports = { upload, uploadToCloudinary };
