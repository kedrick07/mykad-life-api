const express = require('express');
const router = express.Router();
const { Case } = require('../models');
const { requireAuth, requireRole } = require('../middleware');
const { CONSTANTS } = require('../config');
const logger = require('../utils/logger');

// All routes require authentication
router.use(requireAuth);

// Batch sync cases (Registration Officer submits multiple cases)
router.post('/batch-submit', requireRole(CONSTANTS.ROLES.REGISTRATION_OFFICER), async (req, res, next) => {
  try {
    const { caseIds } = req.body;
    
    if (!Array.isArray(caseIds) || caseIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'caseIds array is required'
      });
    }
    
    const results = {
      synced: 0,
      failed: 0,
      errors: []
    };
    
    for (const caseId of caseIds) {
      try {
        const caseDoc = await Case.findById(caseId);
        
        if (!caseDoc) {
          results.failed++;
          results.errors.push({ caseId, error: 'Case not found' });
          continue;
        }
        
        // Verify ownership
        if (caseDoc.createdBy.toString() !== req.userId.toString()) {
          results.failed++;
          results.errors.push({ caseId, error: 'Unauthorized' });
          continue;
        }
        
        // Update status
        if (caseDoc.status === 'draft') {
          caseDoc.status = 'pending_jpn';
          await caseDoc.save();
          results.synced++;
        } else {
          results.failed++;
          results.errors.push({ caseId, error: 'Case not in draft status' });
        }
      } catch (error) {
        results.failed++;
        results.errors.push({ caseId, error: error.message });
      }
    }
    
    logger.info(`Batch sync completed: ${results.synced} synced, ${results.failed} failed`);
    
    res.json({
      success: true,
      message: 'Batch sync completed',
      data: results
    });
  } catch (error) {
    next(error);
  }
});

// Get sync status
router.get('/status', async (req, res, next) => {
  try {
    const userId = req.userId;
    
    const stats = await Case.aggregate([
      { $match: { createdBy: userId } },
      { 
        $group: { 
          _id: '$status', 
          count: { $sum: 1 } 
        } 
      }
    ]);
    
    const statusMap = {};
    stats.forEach(item => {
      statusMap[item._id] = item.count;
    });
    
    res.json({
      success: true,
      data: {
        draft: statusMap.draft || 0,
        pending_jpn: statusMap.pending_jpn || 0,
        pending_info: statusMap.pending_info || 0,
        approved: statusMap.approved || 0,
        rejected: statusMap.rejected || 0
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
