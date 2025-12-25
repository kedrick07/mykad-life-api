const { auditService } = require('../services');
const logger = require('../utils/logger');

// Get audit logs (Admin only)
const getAuditLogs = async (req, res, next) => {
  try {
    const { 
      userId, 
      action, 
      entityType, 
      entityId, 
      userRole,
      startDate, 
      endDate, 
      page = 1, 
      limit = 50 
    } = req.query;
    
    const filters = {
      userId,
      action,
      entityType,
      entityId,
      userRole,
      startDate,
      endDate
    };
    
    const result = await auditService.getAuditLogs(filters, page, limit);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// Get audit trail for specific entity
const getEntityAuditTrail = async (req, res, next) => {
  try {
    const { entityType, entityId } = req.params;
    
    const logs = await auditService.getEntityAuditTrail(entityType, entityId);
    
    res.json({
      success: true,
      data: { logs, total: logs.length }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAuditLogs,
  getEntityAuditTrail
};
