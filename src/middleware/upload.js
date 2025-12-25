const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { ValidationError } = require('../utils/errors');
const { CONSTANTS } = require('../config');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../uploads/evidence');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedImageTypes = CONSTANTS.FILE_LIMITS.ALLOWED_IMAGE_TYPES;
  const allowedAudioTypes = CONSTANTS.FILE_LIMITS.ALLOWED_AUDIO_TYPES;
  
  if ([...allowedImageTypes, ...allowedAudioTypes].includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ValidationError(`Invalid file type: ${file.mimetype}. Allowed: images (jpg, png) and audio (mp3, wav, m4a)`), false);
  }
};

// Multer instance
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: CONSTANTS.FILE_LIMITS.AUDIO_MAX_SIZE // Max 10MB (largest allowed)
  }
});

// Custom middleware to validate file size based on type
const validateFileSize = (req, res, next) => {
  if (!req.file) {
    return next(new ValidationError('No file uploaded'));
  }
  
  const isImage = CONSTANTS.FILE_LIMITS.ALLOWED_IMAGE_TYPES.includes(req.file.mimetype);
  const isAudio = CONSTANTS.FILE_LIMITS.ALLOWED_AUDIO_TYPES.includes(req.file.mimetype);
  
  if (isImage && req.file.size > CONSTANTS.FILE_LIMITS.IMAGE_MAX_SIZE) {
    // Delete the uploaded file
    fs.unlinkSync(req.file.path);
    return next(new ValidationError('Image size exceeds 5MB limit'));
  }
  
  if (isAudio && req.file.size > CONSTANTS.FILE_LIMITS.AUDIO_MAX_SIZE) {
    fs.unlinkSync(req.file.path);
    return next(new ValidationError('Audio size exceeds 10MB limit'));
  }
  
  next();
};

module.exports = {
  upload,
  validateFileSize
};
