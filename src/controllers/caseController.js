const { caseService } = require('../services');
const { getClientIp } = require('../utils/helpers');
const logger = require('../utils/logger');

// Create new case
const createCase = async (req, res, next) => {
  try {
    const ipAddress = getClientIp(req);
    const userAgent = req.get('user-agent');
    
    const newCase = await caseService.createCase(
      req.body,
      req.userId,
      req.user.role,
      ipAddress,
      userAgent
    );
    
    res.status(201).json({
      success: true,
      message: 'Case created successfully',
      data: { case: newCase }
    });
  } catch (error) {
    next(error);
  }
};

// Get case by ID
const getCaseById = async (req, res, next) => {
  try {
    const caseDoc = await caseService.getCaseById(req.params.id);
    
    res.json({
      success: true,
      data: { case: caseDoc }
    });
  } catch (error) {
    next(error);
  }
};

// Get all cases with filters
const getCases = async (req, res, next) => {
  try {
    const { status, kigCode, confidenceLevel, startDate, endDate, page = 1, limit = 20 } = req.query;
    
    const filters = {
      status,
      kigCode,
      confidenceLevel,
      startDate,
      endDate
    };
    
    // Registration officers can only see their own cases
    if (req.user.role === 'registration_officer') {
      filters.createdBy = req.userId;
    }
    
    // JPN officers can only see cases from their district
    if (req.user.role === 'jpn_officer') {
      // Filter by district is handled in service layer
      filters.assignedDistrict = req.user.assignedDistrict;
    }
    
    const result = await caseService.getCases(filters, page, limit);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// Update case
const updateCase = async (req, res, next) => {
  try {
    const ipAddress = getClientIp(req);
    const userAgent = req.get('user-agent');
    
    const updatedCase = await caseService.updateCase(
      req.params.id,
      req.body,
      req.userId,
      req.user.role,
      ipAddress,
      userAgent
    );
    
    res.json({
      success: true,
      message: 'Case updated successfully',
      data: { case: updatedCase }
    });
  } catch (error) {
    next(error);
  }
};

// Submit case for JPN review
const submitCase = async (req, res, next) => {
  try {
    const ipAddress = getClientIp(req);
    const userAgent = req.get('user-agent');
    
    const submittedCase = await caseService.submitCase(
      req.params.id,
      req.userId,
      req.user.role,
      ipAddress,
      userAgent
    );
    
    res.json({
      success: true,
      message: 'Case submitted for JPN review',
      data: { case: submittedCase }
    });
  } catch (error) {
    next(error);
  }
};

// Approve case (JPN Officer only)
const approveCase = async (req, res, next) => {
  try {
    const { notes } = req.body;
    const ipAddress = getClientIp(req);
    const userAgent = req.get('user-agent');
    
    const approvedCase = await caseService.approveCase(
      req.params.id,
      notes,
      req.userId,
      req.user.role,
      ipAddress,
      userAgent
    );
    
    res.json({
      success: true,
      message: 'Case approved successfully',
      data: { case: approvedCase }
    });
  } catch (error) {
    next(error);
  }
};

// Reject case (JPN Officer only)
const rejectCase = async (req, res, next) => {
  try {
    const { reason } = req.body;
    
    if (!reason) {
      return res.status(400).json({
        success: false,
        error: 'Rejection reason is required'
      });
    }
    
    const ipAddress = getClientIp(req);
    const userAgent = req.get('user-agent');
    
    const rejectedCase = await caseService.rejectCase(
      req.params.id,
      reason,
      req.userId,
      req.user.role,
      ipAddress,
      userAgent
    );
    
    res.json({
      success: true,
      message: 'Case rejected',
      data: { case: rejectedCase }
    });
  } catch (error) {
    next(error);
  }
};

// Request additional information (JPN Officer only)
const requestInfo = async (req, res, next) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }
    
    const ipAddress = getClientIp(req);
    const userAgent = req.get('user-agent');
    
    const updatedCase = await caseService.requestInfo(
      req.params.id,
      message,
      req.userId,
      req.user.role,
      ipAddress,
      userAgent
    );
    
    res.json({
      success: true,
      message: 'Additional information requested',
      data: { case: updatedCase }
    });
  } catch (error) {
    next(error);
  }
};

// Delete case (soft delete)
const deleteCase = async (req, res, next) => {
  try {
    const ipAddress = getClientIp(req);
    const userAgent = req.get('user-agent');
    
    await caseService.deleteCase(
      req.params.id,
      req.userId,
      req.user.role,
      ipAddress,
      userAgent
    );
    
    res.json({
      success: true,
      message: 'Case deleted successfully'
    });
  } catch (error) {
    next(error);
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
