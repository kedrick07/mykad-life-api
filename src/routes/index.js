const express = require('express');
const router = express.Router();

// Import route modules
const authRoutes = require('./auth');
const caseRoutes = require('./cases');
const evidenceRoutes = require('./evidence');
const kigRoutes = require('./kig');
const userRoutes = require('./users');
const auditRoutes = require('./audit');
const syncRoutes = require('./sync');

// API v1 routes
router.use('/auth', authRoutes);
router.use('/cases', caseRoutes);
router.use('/evidence', evidenceRoutes);
router.use('/kig', kigRoutes);
router.use('/users', userRoutes);
router.use('/audit', auditRoutes);
router.use('/sync', syncRoutes);

// Health check for API
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'MyKad L.I.F.E. API is healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

module.exports = router;
