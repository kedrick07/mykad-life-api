const express = require('express');
const router = express.Router();
const { kigController } = require('../controllers');
const { requireAuth, requireRole } = require('../middleware');
const { validate } = require('../middleware/validation');
const { kigSchemas } = require('../utils/validators');
const { CONSTANTS } = require('../config');

// All routes require authentication
router.use(requireAuth);

// Get all KIG codes
router.get('/', kigController.getAllKIG);

// Get KIG by code
router.get('/:code', kigController.getKIGByCode);

// Get KIG by geolocation (find nearest)
router.get('/location/nearest', kigController.getKIGByLocation);

// Create new KIG (Admin only)
router.post(
  '/',
  requireRole(CONSTANTS.ROLES.JPN_ADMIN),
  validate(kigSchemas.create),
  kigController.createKIG
);

// Update KIG (Admin only)
router.put(
  '/:code',
  requireRole(CONSTANTS.ROLES.JPN_ADMIN),
  kigController.updateKIG
);

module.exports = router;
