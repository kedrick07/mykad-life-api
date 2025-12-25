const { evidenceService } = require('../services');
const { getClientIp } = require('../utils/helpers');
const logger = require('../utils/logger');

// Upload evidence file
const uploadEvidence = async (req, res, next) => {
  try {
    const { caseId, evidenceType } = req.body;
    
    if (!caseId || !evidenceType) {
      return res.status(400).json({
        success: false,
        error: 'caseId and evidenceType are required'
      });
    }
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }
    
    const ipAddress = getClientIp(req);
    const userAgent = req.get('user-agent');
    
    const evidence = await evidenceService.uploadEvidence(
      req.file,
      caseId,
      evidenceType,
      req.userId,
      req.user.role,
      ipAddress,
      userAgent
    );
    
    res.status(201).json({
      success: true,
      message: 'Evidence uploaded successfully',
      data: { evidence }
    });
  } catch (error) {
    next(error);
  }
};

// Get evidence by ID
const getEvidenceById = async (req, res, next) => {
  try {
    const evidence = await evidenceService.getEvidenceById(req.params.id);
    
    res.json({
      success: true,
      data: { evidence }
    });
  } catch (error) {
    next(error);
  }
};

// Download/view evidence file
const downloadEvidence = async (req, res, next) => {
  try {
    const { filePath, fileName, mimeType } = await evidenceService.getEvidenceFile(req.params.id);
    
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
};

// Delete evidence
const deleteEvidence = async (req, res, next) => {
  try {
    const ipAddress = getClientIp(req);
    const userAgent = req.get('user-agent');
    
    await evidenceService.deleteEvidence(
      req.params.id,
      req.userId,
      req.user.role,
      ipAddress,
      userAgent
    );
    
    res.json({
      success: true,
      message: 'Evidence deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadEvidence,
  getEvidenceById,
  downloadEvidence,
  deleteEvidence
};
