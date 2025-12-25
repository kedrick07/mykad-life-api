const { requireAuth, optionalAuth, generateToken, generateRefreshToken, setAuthCookie, clearAuthCookie } = require('./auth');
const { requireRole, requireVillageAccess, requireCaseAccess } = require('./rbac');
const { validate } = require('./validation');
const { sanitizeData, sanitizeInput } = require('./sanitize');
const { apiLimiter, authLimiter, uploadLimiter } = require('./rateLimiter');
const { upload, validateFileSize } = require('./upload');
const { errorHandler, notFound } = require('./errorHandler');
const requestLogger = require('./requestLogger');

module.exports = {
  requireAuth,
  optionalAuth,
  generateToken,
  generateRefreshToken,
  setAuthCookie,
  clearAuthCookie,
  requireRole,
  requireVillageAccess,
  requireCaseAccess,
  validate,
  sanitizeData,
  sanitizeInput,
  apiLimiter,
  authLimiter,
  uploadLimiter,
  upload,
  validateFileSize,
  errorHandler,
  notFound,
  requestLogger
};
