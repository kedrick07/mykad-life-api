const { AuditLog } = require('../models');
const logger = require('../utils/logger');
const { paginate, paginationResponse } = require('../utils/helpers');

// Create audit log entry
const createAuditLog = async (logData) => {
  try {
    const log = await AuditLog.create(logData);
    return log;
  } catch (error) {
    logger.error('Failed to create audit log:', error);
    // Don't throw error - audit logging should not break main operations
    return null;
  }
};

// Get audit logs with filters
const getAuditLogs = async (filters = {}, page = 1, limit = 50) => {
  try {
    const query = {};
    
    // Apply filters
    if (filters.userId) query.userId = filters.userId;
    if (filters.action) query.action = filters.action;
    if (filters.entityType) query.entityType = filters.entityType;
    if (filters.entityId) query.entityId = filters.entityId;
    if (filters.userRole) query.userRole = filters.userRole;
    
    // Date range filter
    if (filters.startDate || filters.endDate) {
      query.timestamp = {};
      if (filters.startDate) query.timestamp.$gte = new Date(filters.startDate);
      if (filters.endDate) query.timestamp.$lte = new Date(filters.endDate);
    }
    
    const { skip, limit: limitNum } = paginate(page, limit);
    
    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .populate('userId', 'username email role')
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limitNum),
      AuditLog.countDocuments(query)
    ]);
    
    return paginationResponse(logs, total, page, limitNum);
  } catch (error) {
    logger.error('Get audit logs error:', error);
    throw error;
  }
};

// Get audit logs for specific entity
const getEntityAuditTrail = async (entityType, entityId) => {
  try {
    const logs = await AuditLog.find({ entityType, entityId })
      .populate('userId', 'username email role')
      .sort({ timestamp: -1 });
    
    return logs;
  } catch (error) {
    logger.error('Get entity audit trail error:', error);
    throw error;
  }
};

module.exports = {
  createAuditLog,
  getAuditLogs,
  getEntityAuditTrail
};
