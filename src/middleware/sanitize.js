// Custom sanitizer that works with Express 5
const sanitizeData = (req, res, next) => {
  // Sanitize body
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  
  // Sanitize query params
  if (req.query) {
    const sanitized = sanitizeObject(req.query);
    // Create new query object instead of modifying
    Object.keys(req.query).forEach(key => delete req.query[key]);
    Object.assign(req.query, sanitized);
  }
  
  // Sanitize params
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }
  
  next();
};

// Remove MongoDB operators and dangerous characters
const sanitizeObject = (obj) => {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item));
  }
  
  const sanitized = {};
  for (let key in obj) {
    // Remove keys starting with $ or containing dots
    if (key.startsWith('$') || key.includes('.')) {
      continue;
    }
    
    if (typeof obj[key] === 'object' && obj[key] !== null) {
      sanitized[key] = sanitizeObject(obj[key]);
    } else if (typeof obj[key] === 'string') {
      // Remove script tags
      sanitized[key] = obj[key].replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    } else {
      sanitized[key] = obj[key];
    }
  }
  
  return sanitized;
};

// Custom sanitizer for specific fields (keep this)
const sanitizeInput = (req, res, next) => {
  if (req.body) req.body = sanitizeObject(req.body);
  if (req.query) {
    const sanitized = sanitizeObject(req.query);
    Object.keys(req.query).forEach(key => delete req.query[key]);
    Object.assign(req.query, sanitized);
  }
  if (req.params) req.params = sanitizeObject(req.params);
  
  next();
};

module.exports = {
  sanitizeData,
  sanitizeInput
};
