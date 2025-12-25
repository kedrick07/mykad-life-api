const { Case, Evidence, KIG, AuditLog } = require('../models');
const { NotFoundError, ValidationError } = require('../utils/errors');
const { CONSTANTS } = require('../config');
const logger = require('../utils/logger');

// Create new case
const createCase = async (caseData, userId, userRole, ipAddress, userAgent) => {
  try {
    // Verify KIG code exists
    const kig = await KIG.findOne({ code: caseData.kigCode });
    if (!kig) {
      throw new ValidationError('Invalid KIG code');
    }
    
    // Generate unique case ID
    const caseId = await Case.generateCaseId();
    
    // Create case
    const newCase = await Case.create({
      ...caseData,
      caseId,
      createdBy: userId,
      status: 'draft'
    });
    
    // Create audit log
    await AuditLog.create({
      userId,
      userRole,
      action: CONSTANTS.AUDIT_ACTIONS.CASE_CREATED,
      entityType: 'case',
      entityId: newCase._id,
      ipAddress,
      userAgent,
      notes: `Case ${caseId} created`
    });
    
    logger.info(`Case created: ${caseId} by user ${userId}`);
    
    return newCase;
  } catch (error) {
    logger.error('Case creation error:', error);
    throw error;
  }
};

// Get case by ID
const getCaseById = async (caseId) => {
  try {
    const caseDoc = await Case.findById(caseId)
      .populate('createdBy', 'username email role')
      .populate('jpnApprovedBy', 'username email role')
      .populate('evidence.fileRef');
    
    if (!caseDoc) {
      throw new NotFoundError('Case not found');
    }
    
    return caseDoc;
  } catch (error) {
    throw error;
  }
};

// Get cases with filters and pagination
const getCases = async (filters = {}, page = 1, limit = 20) => {
  try {
    const query = { deletedAt: null }; // Exclude soft-deleted cases
    
    // Apply filters
    if (filters.status) query.status = filters.status;
    if (filters.kigCode) query.kigCode = filters.kigCode;
    if (filters.createdBy) query.createdBy = filters.createdBy;
    if (filters.confidenceLevel) query.confidenceLevel = filters.confidenceLevel;
    
    // Date range filter
    if (filters.startDate || filters.endDate) {
      query.createdAt = {};
      if (filters.startDate) query.createdAt.$gte = new Date(filters.startDate);
      if (filters.endDate) query.createdAt.$lte = new Date(filters.endDate);
    }
    
    const skip = (page - 1) * limit;
    
    const [cases, total] = await Promise.all([
      Case.find(query)
        .populate('createdBy', 'username email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Case.countDocuments(query)
    ]);
    
    return {
      cases,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  } catch (error) {
    logger.error('Get cases error:', error);
    throw error;
  }
};

// Update case
const updateCase = async (caseId, updates, userId, userRole, ipAddress, userAgent) => {
  try {
    const caseDoc = await Case.findById(caseId);
    
    if (!caseDoc) {
      throw new NotFoundError('Case not found');
    }
    
    // Store old values for audit
    const oldValues = {
      status: caseDoc.status,
      jpnReviewNotes: caseDoc.jpnReviewNotes
    };
    
    // Update case
    Object.assign(caseDoc, updates);
    await caseDoc.save();
    
    // Create audit log
    await AuditLog.create({
      userId,
      userRole,
      action: CONSTANTS.AUDIT_ACTIONS.CASE_UPDATED,
      entityType: 'case',
      entityId: caseDoc._id,
      changes: { before: oldValues, after: updates },
      ipAddress,
      userAgent,
      notes: `Case ${caseDoc.caseId} updated`
    });
    
    logger.info(`Case updated: ${caseDoc.caseId}`);
    
    return caseDoc;
  } catch (error) {
    logger.error('Case update error:', error);
    throw error;
  }
};

// Submit case for JPN review
const submitCase = async (caseId, userId, userRole, ipAddress, userAgent) => {
  try {
    const caseDoc = await Case.findById(caseId);
    
    if (!caseDoc) {
      throw new NotFoundError('Case not found');
    }
    
    if (caseDoc.status !== 'draft' && caseDoc.status !== 'pending_info') {
      throw new ValidationError('Only draft or pending info cases can be submitted');
    }
    
    caseDoc.status = 'pending_jpn';
    await caseDoc.save();
    
    await AuditLog.create({
      userId,
      userRole,
      action: CONSTANTS.AUDIT_ACTIONS.CASE_SUBMITTED,
      entityType: 'case',
      entityId: caseDoc._id,
      ipAddress,
      userAgent,
      notes: `Case ${caseDoc.caseId} submitted for JPN review`
    });
    
    logger.info(`Case submitted: ${caseDoc.caseId}`);
    
    return caseDoc;
  } catch (error) {
    logger.error('Case submission error:', error);
    throw error;
  }
};

// Approve case (JPN Officer)
const approveCase = async (caseId, notes, userId, userRole, ipAddress, userAgent) => {
  try {
    const caseDoc = await Case.findById(caseId);
    
    if (!caseDoc) {
      throw new NotFoundError('Case not found');
    }
    
    caseDoc.status = 'approved';
    caseDoc.jpnApprovedBy = userId;
    caseDoc.jpnApprovedAt = new Date();
    caseDoc.jpnReviewNotes = notes;
    
    await caseDoc.save();
    
    await AuditLog.create({
      userId,
      userRole,
      action: CONSTANTS.AUDIT_ACTIONS.CASE_APPROVED,
      entityType: 'case',
      entityId: caseDoc._id,
      ipAddress,
      userAgent,
      notes: `Case ${caseDoc.caseId} approved by JPN officer`
    });
    
    logger.info(`Case approved: ${caseDoc.caseId} by user ${userId}`);
    
    return caseDoc;
  } catch (error) {
    logger.error('Case approval error:', error);
    throw error;
  }
};

// Reject case (JPN Officer)
const rejectCase = async (caseId, reason, userId, userRole, ipAddress, userAgent) => {
  try {
    const caseDoc = await Case.findById(caseId);
    
    if (!caseDoc) {
      throw new NotFoundError('Case not found');
    }
    
    caseDoc.status = 'rejected';
    caseDoc.rejectionReason = reason;
    caseDoc.jpnApprovedBy = userId;
    caseDoc.jpnApprovedAt = new Date();
    
    await caseDoc.save();
    
    await AuditLog.create({
      userId,
      userRole,
      action: CONSTANTS.AUDIT_ACTIONS.CASE_REJECTED,
      entityType: 'case',
      entityId: caseDoc._id,
      ipAddress,
      userAgent,
      notes: `Case ${caseDoc.caseId} rejected: ${reason}`
    });
    
    logger.info(`Case rejected: ${caseDoc.caseId}`);
    
    return caseDoc;
  } catch (error) {
    logger.error('Case rejection error:', error);
    throw error;
  }
};

// Request additional info (JPN Officer)
const requestInfo = async (caseId, message, userId, userRole, ipAddress, userAgent) => {
  try {
    const caseDoc = await Case.findById(caseId);
    
    if (!caseDoc) {
      throw new NotFoundError('Case not found');
    }
    
    caseDoc.status = 'pending_info';
    caseDoc.jpnReviewNotes = message;
    
    await caseDoc.save();
    
    await AuditLog.create({
      userId,
      userRole,
      action: CONSTANTS.AUDIT_ACTIONS.CASE_INFO_REQUESTED,
      entityType: 'case',
      entityId: caseDoc._id,
      ipAddress,
      userAgent,
      notes: `Additional info requested for case ${caseDoc.caseId}`
    });
    
    logger.info(`Info requested for case: ${caseDoc.caseId}`);
    
    return caseDoc;
  } catch (error) {
    logger.error('Request info error:', error);
    throw error;
  }
};

// Soft delete case
const deleteCase = async (caseId, userId, userRole, ipAddress, userAgent) => {
  try {
    const caseDoc = await Case.findById(caseId);
    
    if (!caseDoc) {
      throw new NotFoundError('Case not found');
    }
    
    caseDoc.deletedAt = new Date();
    await caseDoc.save();
    
    await AuditLog.create({
      userId,
      userRole,
      action: CONSTANTS.AUDIT_ACTIONS.CASE_UPDATED,
      entityType: 'case',
      entityId: caseDoc._id,
      ipAddress,
      userAgent,
      notes: `Case ${caseDoc.caseId} deleted`
    });
    
    logger.info(`Case deleted: ${caseDoc.caseId}`);
    
    return true;
  } catch (error) {
    logger.error('Case deletion error:', error);
    throw error;
  }
};

module.exports = {
  createCase,
  getCaseById,
  getCases,
  updateCase,
  submitCase,
  approveCase,
  rejectCase,
  requestInfo,
  deleteCase
};
