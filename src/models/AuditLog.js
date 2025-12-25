const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
    required: true,
    index: true,
    expires: 220752 * 3600 // TTL: 7 years in hours (7 * 365 * 24)
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userRole: {
    type: String,
    enum: ['registration_officer', 'jpn_officer', 'jpn_admin', 'system'],
    required: true
  },
  action: {
    type: String,
    enum: [
      'user_created',
      'user_updated',
      'user_deleted',
      'user_login',
      'user_logout',
      'user_login_failed',
      'case_created',
      'case_updated',
      'case_submitted',
      'case_approved',
      'case_rejected',
      'case_info_requested',
      'evidence_uploaded',
      'evidence_deleted',
      'kig_created',
      'kig_updated',
      'sync_initiated',
      'sync_completed',
      'sync_failed'
    ],
    required: true
  },
  entityType: {
    type: String,
    enum: ['user', 'case', 'evidence', 'kig', 'system'],
    required: true
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  changes: {
    type: mongoose.Schema.Types.Mixed, // Stores before/after values
    default: {}
  },
  ipAddress: {
    type: String,
    required: true
  },
  userAgent: {
    type: String
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: false // We use custom timestamp field
});

// Indexes
auditLogSchema.index({ timestamp: 1 }); // TTL index
auditLogSchema.index({ userId: 1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ entityId: 1 });
auditLogSchema.index({ entityType: 1 });

// Compound index for common queries
auditLogSchema.index({ entityType: 1, entityId: 1, timestamp: -1 });

// Prevent updates and deletes (append-only)
auditLogSchema.pre('updateOne', function(next) {
  next(new Error('Audit logs cannot be updated'));
});

auditLogSchema.pre('findOneAndUpdate', function(next) {
  next(new Error('Audit logs cannot be updated'));
});

auditLogSchema.pre('findOneAndDelete', function(next) {
  next(new Error('Audit logs cannot be deleted'));
});

auditLogSchema.pre('deleteOne', function(next) {
  next(new Error('Audit logs cannot be deleted'));
});

auditLogSchema.pre('deleteMany', function(next) {
  next(new Error('Audit logs cannot be deleted'));
});

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

module.exports = AuditLog;
