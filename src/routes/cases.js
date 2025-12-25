const express = require('express');
const router = express.Router();
const { caseController } = require('../controllers');
const { requireAuth, requireRole, requireCaseAccess } = require('../middleware');
const { validate } = require('../middleware/validation');
const { caseSchemas } = require('../utils/validators');
const { CONSTANTS } = require('../config');

// All routes require authentication
router.use(requireAuth);

// Get all cases (with filters)
router.get('/', caseController.getCases);

// Create new case (Registration Officer only)
router.post(
  '/',
  requireRole(CONSTANTS.ROLES.REGISTRATION_OFFICER),
  validate(caseSchemas.create),
  caseController.createCase
);

// Get case by ID
router.get('/:id', requireCaseAccess, caseController.getCaseById);

// Update case
router.put(
  '/:id',
  requireCaseAccess,
  validate(caseSchemas.update),
  caseController.updateCase
);

// Submit case for JPN review (Registration Officer only)
router.post(
  '/:id/submit',
  requireRole(CONSTANTS.ROLES.REGISTRATION_OFFICER),
  requireCaseAccess,
  caseController.submitCase
);

// Approve case (JPN Officer and Admin only)
router.post(
  '/:id/approve',
  requireRole(CONSTANTS.ROLES.JPN_OFFICER, CONSTANTS.ROLES.JPN_ADMIN),
  requireCaseAccess,
  caseController.approveCase
);

// Reject case (JPN Officer and Admin only)
router.post(
  '/:id/reject',
  requireRole(CONSTANTS.ROLES.JPN_OFFICER, CONSTANTS.ROLES.JPN_ADMIN),
  requireCaseAccess,
  caseController.rejectCase
);

// Request additional info (JPN Officer and Admin only)
router.post(
  '/:id/request-info',
  requireRole(CONSTANTS.ROLES.JPN_OFFICER, CONSTANTS.ROLES.JPN_ADMIN),
  requireCaseAccess,
  caseController.requestInfo
);

// Delete case (Admin only)
router.delete(
  '/:id',
  requireRole(CONSTANTS.ROLES.JPN_ADMIN),
  caseController.deleteCase
);

module.exports = router;
