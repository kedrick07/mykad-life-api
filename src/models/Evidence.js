const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema({
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: true
  },
  evidenceType: {
    type: String,
    enum: ['mother_mykad', 'father_mykad', 'baby_photo', 'consent_audio', 'witness_audio'],
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true,
    max: [10485760, 'File size cannot exceed 10MB'] // 10MB max
  },
  fileMimeType: {
    type: String,
    required: true,
    enum: ['image/jpeg', 'image/jpg', 'image/png', 'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/m4a']
  },
  fileHash: {
    type: String, // SHA-256 hash for integrity verification
    required: true
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  },
  ipAddress: {
    type: String
  }
}, {
  timestamps: true
});

// Indexes
evidenceSchema.index({ caseId: 1 });
evidenceSchema.index({ evidenceType: 1 });
evidenceSchema.index({ fileHash: 1 });

// Virtual for file size in MB
evidenceSchema.virtual('fileSizeMB').get(function() {
  return (this.fileSize / (1024 * 1024)).toFixed(2);
});

const Evidence = mongoose.model('Evidence', evidenceSchema);

module.exports = Evidence;
