const rateLimit = require('express-rate-limit');
const MongoStore = require('rate-limit-mongo');
const { RateLimitError } = require('../utils/errors');

// General API rate limiter
const apiLimiter = rateLimit({
  store: new MongoStore({
    uri: process.env.MONGODB_URI,
    collectionName: 'rateLimits',
    expireTimeMs: 15 * 60 * 1000 // 15 minutes
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    next(new RateLimitError('Too many requests, please slow down'));
  }
});

// Strict rate limiter for auth endpoints
const authLimiter = rateLimit({
  store: new MongoStore({
    uri: process.env.MONGODB_URI,
    collectionName: 'authRateLimits',
    expireTimeMs: 15 * 60 * 1000
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 login attempts per window
  skipSuccessfulRequests: true, // Don't count successful requests
  message: 'Too many login attempts, please try again after 15 minutes',
  handler: (req, res, next) => {
    next(new RateLimitError('Too many login attempts. Account temporarily locked for 15 minutes'));
  }
});

// File upload rate limiter
const uploadLimiter = rateLimit({
  store: new MongoStore({
    uri: process.env.MONGODB_URI,
    collectionName: 'uploadRateLimits',
    expireTimeMs: 60 * 60 * 1000 // 1 hour
  }),
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 uploads per hour
  message: 'Too many file uploads, please try again later',
  handler: (req, res, next) => {
    next(new RateLimitError('Upload limit exceeded. Please try again in an hour'));
  }
});

module.exports = {
  apiLimiter,
  authLimiter,
  uploadLimiter
};
