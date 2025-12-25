const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema({
  caseId: {
    type: String,
    required: true,
    unique: true,
    // Format: PKT-2025-12-24-001
    match: /^PKT-\d{4}-\d{2}-\d{2}-\d{3}$/
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Parent details
  motherNric: {
    type: String,
    required: [true, 'Mother NRIC is required'],
    match: /^\d{6}-\d{2}-\d{4}$/
  },
  motherName: {
    type: String,
    required: [true, 'Mother name is required'],
    trim: true
  },
  fatherNric: {
    type: String,
    match: /^\d{6}-\d{2}-\d{4}$/
  },
  fatherName: {
    type: String,
    trim: true
  },
  skipFather: {
    type: Boolean,
    default: false
  },
  
  // Baby details
  babySex: {
    type: String,
    enum: ['male', 'female'],
    required: [true, 'Baby sex is required']
  },
  babyWeight: {
    type: Number,
    required: [true, 'Baby weight is required'],
    min: [0.5, 'Weight must be at least 0.5 kg'],
    max: [10, 'Weight must be less than 10 kg']
  },
  babyBirthDate: {
    type: Date,
    required: [true, 'Birth date is required'],
    max: [Date.now, 'Birth date cannot be in the future']
  },
  babyBirthTime: {
    type: String,
    required: [true, 'Birth time is required'],
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
  },
  babyComplications: {
    type: Boolean,
    default: false
  },
  babyComplicationsText: {
    type: String,
    trim: true
  },
  
  // Location & Dialect
  kigCode: {
    type: String,
    required: [true, 'KIG code is required'],
    ref: 'KIG'
  },
  recordingDialect: {
    type: String,
    enum: ['semai', 'temiar', 'jakun', 'temuan', 'batek', 'jahai', 'lanoh', 'semelai', 'temoq', 'ms', 'en'],
    required: [true, 'Recording dialect is required']
  },
  gpsLatitude: {
    type: Number,
    required: [true, 'GPS latitude is required'],
    min: -90,
    max: 90
  },
  gpsLongitude: {
    type: Number,
    required: [true, 'GPS longitude is required'],
    min: -180,
    max: 180
  },
  
  // Evidence references
  evidence: [{
    evidenceType: {
      type: String,
      enum: ['mother_mykad', 'father_mykad', 'baby_photo', 'consent_audio', 'witness_audio'],
      required: true
    },
    fileRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Evidence',
      required: true
    }
  }],
  
  // Confidence & Status
  confidenceLevel: {
    type: String,
    enum: ['high', 'medium', 'low'],
    required: true,
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'pending_jpn', 'pending_info', 'approved', 'rejected'],
    default: 'draft',
    required: true
  },
  
  // JPN Review
  jpnReviewNotes: {
    type: String,
    trim: true
  },
  jpnApprovedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  jpnApprovedAt: {
    type: Date
  },
  rejectionReason: {
    type: String,
    trim: true
  },
  
  // Soft delete
  deletedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes for performance
caseSchema.index({ caseId: 1 }, { unique: true });
caseSchema.index({ createdBy: 1 });
caseSchema.index({ kigCode: 1 });
caseSchema.index({ status: 1 });
caseSchema.index({ createdAt: -1 });
caseSchema.index({ 'evidence.evidenceType': 1 });

// Compound index for JPN officer queries
caseSchema.index({ status: 1, kigCode: 1, createdAt: -1 });

// Virtual for case age in days
caseSchema.virtual('ageInDays').get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Virtual for priority based on age
caseSchema.virtual('priority').get(function() {
  const age = this.ageInDays;
  if (age > 30) return 'critical';
  if (age > 14) return 'high';
  return 'normal';
});

// Method to generate case ID
caseSchema.statics.generateCaseId = async function() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  const prefix = `PKT-${year}-${month}-${day}`;
  
  // Find the last case created today
  const lastCase = await this.findOne({ 
    caseId: new RegExp(`^${prefix}`) 
  }).sort({ caseId: -1 });
  
  let sequence = 1;
  if (lastCase) {
    const lastSequence = parseInt(lastCase.caseId.split('-').pop());
    sequence = lastSequence + 1;
  }
  
  return `${prefix}-${String(sequence).padStart(3, '0')}`;
};

// Method to calculate confidence level based on evidence
caseSchema.methods.calculateConfidence = function() {
  const evidenceTypes = this.evidence.map(e => e.evidenceType);
  
  const hasMotherMyKad = evidenceTypes.includes('mother_mykad');
  const hasFatherMyKad = evidenceTypes.includes('father_mykad');
  const hasConsentAudio = evidenceTypes.includes('consent_audio');
  const hasGPS = !!(this.gpsLatitude && this.gpsLongitude);
  
  let score = 0;
  if (hasMotherMyKad) score += 3;
  if (hasFatherMyKad) score += 2;
  if (hasConsentAudio) score += 2;
  if (hasGPS) score += 1;
  
  if (score >= 6) return 'high';
  if (score >= 4) return 'medium';
  return 'low';
};

// Pre-save middleware to auto-calculate confidence
caseSchema.pre('save', function(next) {
  if (this.evidence && this.evidence.length > 0) {
    this.confidenceLevel = this.calculateConfidence();
  }
  next();
});

const Case = mongoose.model('Case', caseSchema);

module.exports = Case;
