const { AuthorizationError } = require('../utils/errors');
const { CONSTANTS } = require('../config');
const logger = require('../utils/logger');

// Require specific role(s)
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new AuthorizationError('Authentication required');
      }
      
      if (!allowedRoles.includes(req.user.role)) {
        logger.warn(`Unauthorized access attempt by user ${req.user.username} with role ${req.user.role}`);
        throw new AuthorizationError(`Access denied. Required role: ${allowedRoles.join(' or ')}`);
      }
      
      next();
    } catch (error) {
      next(error);
    }
  };
};

// Check if user can access specific village (for Registration Officers)
const requireVillageAccess = (req, res, next) => {
  try {
    if (!req.user) {
      throw new AuthorizationError('Authentication required');
    }
    
    // Admin and JPN officers have access to all villages
    if (req.user.role === CONSTANTS.ROLES.JPN_ADMIN || req.user.role === CONSTANTS.ROLES.JPN_OFFICER) {
      return next();
    }
    
    // Registration officers can only access their assigned village
    const requestedKigCode = req.body.kigCode || req.params.kigCode || req.query.kigCode;
    
    if (requestedKigCode && req.user.assignedVillage !== requestedKigCode) {
      logger.warn(`User ${req.user.username} attempted to access village ${requestedKigCode} without permission`);
      throw new AuthorizationError('You do not have access to this village');
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

// Check if user can access specific case
const requireCaseAccess = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AuthorizationError('Authentication required');
    }
    
    const { Case } = require('../models');
    const caseId = req.params.id || req.params.caseId;
    
    if (!caseId) {
      return next();
    }
    
    const caseDoc = await Case.findById(caseId);
    
    if (!caseDoc) {
      return next(); // Let controller handle not found
    }
    
    // Admin can access all cases
    if (req.user.role === CONSTANTS.ROLES.JPN_ADMIN) {
      return next();
    }
    
    // Registration officer can only access their own cases
    if (req.user.role === CONSTANTS.ROLES.REGISTRATION_OFFICER) {
      if (caseDoc.createdBy.toString() !== req.user._id.toString()) {
        throw new AuthorizationError('You can only access cases you created');
      }
    }
    
    // JPN officer can access cases from their district
    if (req.user.role === CONSTANTS.ROLES.JPN_OFFICER) {
      const { KIG } = require('../models');
      const kig = await KIG.findOne({ code: caseDoc.kigCode });
      
      if (kig && kig.stateCode !== req.user.assignedDistrict) {
        throw new AuthorizationError('You can only access cases from your assigned district');
      }
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  requireRole,
  requireVillageAccess,
  requireCaseAccess
};
