const express = require('express');
const router = express.Router();
const { evidenceController } = require('../controllers');
const { requireAuth } = require('../middleware/auth');
const { upload, validateFileSize } = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/rateLimiter');

// All routes require authentication
router.use(requireAuth);

// Upload evidence file
router.post(
  '/upload',
  uploadLimiter,
  upload.single('file'),
  validateFileSize,
  evidenceController.uploadEvidence
);

// Get evidence metadata by ID
router.get('/:id', evidenceController.getEvidenceById);

// Download/view evidence file
router.get('/:id/download', evidenceController.downloadEvidence);

// Delete evidence (creator or admin only)
router.delete('/:id', evidenceController.deleteEvidence);

module.exports = router;
