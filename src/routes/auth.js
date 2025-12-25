const express = require('express');
const router = express.Router();
const { authController } = require('../controllers');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const { authLimiter } = require('../middleware/rateLimiter');
const { userSchemas } = require('../utils/validators');

// Public routes
router.post('/register', validate(userSchemas.register), authController.register);
router.post('/login', authLimiter, validate(userSchemas.login), authController.login);
router.post('/refresh', authController.refresh);

// Protected routes
router.post('/logout', requireAuth, authController.logout);
router.get('/profile', requireAuth, authController.getProfile);

module.exports = router;
