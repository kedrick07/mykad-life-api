// Extract IP address from request
const getClientIp = (req) => {
  return req.headers['x-forwarded-for']?.split(',')[0] || 
         req.headers['x-real-ip'] || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress ||
         'unknown';
};

// Sanitize user object (remove sensitive fields)
const sanitizeUser = (user) => {
  const userObj = user.toObject ? user.toObject() : user;
  delete userObj.passwordHash;
  delete userObj.loginAttempts;
  delete userObj.lockoutUntil;
  return userObj;
};

// Pagination helper
const paginate = (page = 1, limit = 20) => {
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  
  return {
    skip: (pageNum - 1) * limitNum,
    limit: limitNum > 100 ? 100 : limitNum // Max 100 items per page
  };
};

// Format pagination response
const paginationResponse = (data, total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    data,
    pagination: {
      total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  };
};

// Sleep utility for testing/rate limiting
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

module.exports = {
  getClientIp,
  sanitizeUser,
  paginate,
  paginationResponse,
  sleep
};
