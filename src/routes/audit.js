const express = require('express');
const router = express.Router();
const { auditController } = require('../controllers');
const { requireAuth, requireRole } = require('../middleware');
const { CONSTANTS } = require('../config');

// All routes require authentication and admin role
router.use(requireAuth);
router.use(requireRole(CONSTANTS.ROLES.JPN_ADMIN, CONSTANTS.ROLES.JPN_OFFICER));

// Get audit logs with filters
router.get('/', auditController.getAuditLogs);

// Get audit trail for specific entity
router.get('/:entityType/:entityId', auditController.getEntityAuditTrail);

module.exports = router;
