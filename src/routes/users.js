const express = require('express');
const router = express.Router();
const { userController } = require('../controllers');
const { requireAuth, requireRole } = require('../middleware');
const { validate } = require('../middleware/validation');
const { userSchemas } = require('../utils/validators');
const { CONSTANTS } = require('../config');

// All routes require authentication
router.use(requireAuth);

// Get all users (Admin only)
router.get(
  '/',
  requireRole(CONSTANTS.ROLES.JPN_ADMIN),
  userController.getAllUsers
);

// Get user by ID (Admin only)
router.get(
  '/:id',
  requireRole(CONSTANTS.ROLES.JPN_ADMIN),
  userController.getUserById
);

// Update user (Admin or self)
router.put(
  '/:id',
  validate(userSchemas.update),
  userController.updateUser
);

// Deactivate user (Admin only)
router.post(
  '/:id/deactivate',
  requireRole(CONSTANTS.ROLES.JPN_ADMIN),
  userController.deactivateUser
);

// Reactivate user (Admin only)
router.post(
  '/:id/reactivate',
  requireRole(CONSTANTS.ROLES.JPN_ADMIN),
  userController.reactivateUser
);

module.exports = router;
