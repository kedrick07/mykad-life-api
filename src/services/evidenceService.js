const fs = require('fs').promises;
const path = require('path');
const { Evidence, Case, AuditLog } = require('../models');
const { generateFileHash } = require('../utils/crypto');
const { NotFoundError, ValidationError } = require('../utils/errors');
const { CONSTANTS } = require('../config');
const logger = require('../utils/logger');

// Upload evidence file
const uploadEvidence = async (file, caseId, evidenceType, userId, userRole, ipAddress, userAgent) => {
  try {
    // Verify case exists
    const caseDoc = await Case.findById(caseId);
    if (!caseDoc) {
      // Delete uploaded file if case doesn't exist
      await fs.unlink(file.path);
      throw new NotFoundError('Case not found');
    }
    
    // Generate file hash for integrity
    const fileBuffer = await fs.readFile(file.path);
    const fileHash = generateFileHash(fileBuffer);
    
    // Create evidence record
    const evidence = await Evidence.create({
      caseId,
      evidenceType,
      filePath: file.path,
      fileName: file.filename,
      fileSize: file.size,
      fileMimeType: file.mimetype,
      fileHash,
      ipAddress
    });
    
    // Add evidence reference to case
    caseDoc.evidence.push({
      evidenceType,
      fileRef: evidence._id
    });
    
    // Recalculate confidence level
    caseDoc.confidenceLevel = caseDoc.calculateConfidence();
    await caseDoc.save();
    
    // Create audit log
    await AuditLog.create({
      userId,
      userRole,
      action: CONSTANTS.AUDIT_ACTIONS.EVIDENCE_UPLOADED,
      entityType: 'evidence',
      entityId: evidence._id,
      ipAddress,
      userAgent,
      notes: `Evidence ${evidenceType} uploaded for case ${caseDoc.caseId}`
    });
    
    logger.info(`Evidence uploaded: ${evidenceType} for case ${caseDoc.caseId}`);
    
    return evidence;
  } catch (error) {
    // Clean up file on error
    if (file && file.path) {
      try {
        await fs.unlink(file.path);
      } catch (unlinkError) {
        logger.error('Failed to delete file after error:', unlinkError);
      }
    }
    logger.error('Evidence upload error:', error);
    throw error;
  }
};

// Get evidence by ID
const getEvidenceById = async (evidenceId) => {
  try {
    const evidence = await Evidence.findById(evidenceId);
    
    if (!evidence) {
      throw new NotFoundError('Evidence not found');
    }
    
    return evidence;
  } catch (error) {
    throw error;
  }
};

// Get evidence file stream
const getEvidenceFile = async (evidenceId) => {
  try {
    const evidence = await Evidence.findById(evidenceId);
    
    if (!evidence) {
      throw new NotFoundError('Evidence not found');
    }
    
    // Verify file exists
    try {
      await fs.access(evidence.filePath);
    } catch (err) {
      throw new NotFoundError('Evidence file not found on server');
    }
    
    return {
      filePath: evidence.filePath,
      fileName: evidence.fileName,
      mimeType: evidence.fileMimeType
    };
  } catch (error) {
    throw error;
  }
};

// Delete evidence
const deleteEvidence = async (evidenceId, userId, userRole, ipAddress, userAgent) => {
  try {
    const evidence = await Evidence.findById(evidenceId);
    
    if (!evidence) {
      throw new NotFoundError('Evidence not found');
    }
    
    // Remove from case
    await Case.updateOne(
      { _id: evidence.caseId },
      { $pull: { evidence: { fileRef: evidenceId } } }
    );
    
    // Delete file
    try {
      await fs.unlink(evidence.filePath);
    } catch (err) {
      logger.warn(`Failed to delete file: ${evidence.filePath}`, err);
    }
    
    // Delete evidence record
    await Evidence.deleteOne({ _id: evidenceId });
    
    // Create audit log
    await AuditLog.create({
      userId,
      userRole,
      action: CONSTANTS.AUDIT_ACTIONS.EVIDENCE_DELETED,
      entityType: 'evidence',
      entityId: evidenceId,
      ipAddress,
      userAgent,
      notes: `Evidence ${evidence.evidenceType} deleted`
    });
    
    logger.info(`Evidence deleted: ${evidenceId}`);
    
    return true;
  } catch (error) {
    logger.error('Evidence deletion error:', error);
    throw error;
  }
};

module.exports = {
  uploadEvidence,
  getEvidenceById,
  getEvidenceFile,
  deleteEvidence
};
