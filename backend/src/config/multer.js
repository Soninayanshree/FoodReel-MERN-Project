const multer = require("multer");

// Allowed video MIME types
const allowedVideoTypes = [
  "video/mp4",
  "video/mpeg",
  "video/webm",
  "video/quicktime",
];

// Allowed image MIME types
const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

// Configure Multer for video uploads (50 MB)
const upload = multer({
  // Store uploaded files temporarily in memory
  storage: multer.memoryStorage(),

  // Maximum file size: 50 MB
  limits: {
    fileSize: 50 * 1024 * 1024,
  },

  // Validate uploaded file type
  fileFilter: (req, file, cb) => {
    if (!allowedVideoTypes.includes(file.mimetype)) {
      const error = new Error(
        "Only MP4, MPEG, WebM, and MOV videos are allowed"
      );

      error.statusCode = 400;

      return cb(error);
    }

    cb(null, true);
  },
});

// Configure Multer for image uploads (5 MB)
const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (!allowedImageTypes.includes(file.mimetype)) {
      const error = new Error(
        "Only JPEG, PNG, and WebP images are allowed"
      );

      error.statusCode = 400;

      return cb(error);
    }

    cb(null, true);
  },
});

module.exports = upload;
module.exports.upload = upload;
module.exports.uploadImage = uploadImage;
