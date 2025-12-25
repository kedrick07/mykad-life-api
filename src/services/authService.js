const jwt = require('jsonwebtoken');
const { User, AuditLog } = require('../models');
const { AuthenticationError, ValidationError } = require('../utils/errors');
const { sanitizeUser, getClientIp } = require('../utils/helpers');
const logger = require('../utils/logger');
const { CONSTANTS } = require('../config');

// Register new user
const register = async (userData, ipAddress, userAgent) => {
  try {
    // Check if username already exists
    const existingUser = await User.findOne({ username: userData.username });
    if (existingUser) {
      throw new ValidationError('Username already exists');
    }
    
    // Check if email already exists
    const existingEmail = await User.findOne({ email: userData.email });
    if (existingEmail) {
      throw new ValidationError('Email already exists');
    }
    
    // Create user (password will be hashed by pre-save hook)
    const user = await User.create({
      ...userData,
      passwordHash: userData.password // Will be hashed by model
    });
    
    // Create audit log
    await AuditLog.create({
      userId: user._id,
      userRole: user.role,
      action: CONSTANTS.AUDIT_ACTIONS.USER_CREATED,
      entityType: 'user',
      entityId: user._id,
      ipAddress,
      userAgent,
      notes: `User ${user.username} registered`
    });
    
    logger.info(`New user registered: ${user.username}`);
    
    return sanitizeUser(user);
  } catch (error) {
    logger.error('Registration error:', error);
    throw error;
  }
};

// Login user
const login = async (username, password, ipAddress, userAgent) => {
  try {
    // Find user (include password for comparison)
    const user = await User.findOne({ username }).select('+passwordHash');
    
    if (!user) {
      // Log failed attempt
      await AuditLog.create({
        userId: null,
        userRole: 'system',
        action: CONSTANTS.AUDIT_ACTIONS.USER_LOGIN_FAILED,
        entityType: 'user',
        entityId: null,
        ipAddress,
        userAgent,
        notes: `Failed login attempt for username: ${username}`
      });
      
      throw new AuthenticationError('Invalid username or password');
    }
    
    // Check if account is locked
    if (user.isLocked) {
      throw new AuthenticationError('Account is temporarily locked. Please try again later');
    }
    
    // Compare password
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      // Increment login attempts
      await user.incrementLoginAttempts();
      
      await AuditLog.create({
        userId: user._id,
        userRole: user.role,
        action: CONSTANTS.AUDIT_ACTIONS.USER_LOGIN_FAILED,
        entityType: 'user',
        entityId: user._id,
        ipAddress,
        userAgent,
        notes: `Failed login attempt ${user.loginAttempts + 1}/5`
      });
      
      throw new AuthenticationError('Invalid username or password');
    }
    
    // Check if account is active
    if (!user.isActive) {
      throw new AuthenticationError('Account is deactivated');
    }
    
    // Reset login attempts on successful login
    await user.resetLoginAttempts();
    
    // Generate tokens
    const accessToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || '24h' }
    );
    
    const refreshToken = jwt.sign(
      { userId: user._id, type: 'refresh' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' }
    );
    
    // Create audit log
    await AuditLog.create({
      userId: user._id,
      userRole: user.role,
      action: CONSTANTS.AUDIT_ACTIONS.USER_LOGIN,
      entityType: 'user',
      entityId: user._id,
      ipAddress,
      userAgent,
      notes: `User ${user.username} logged in successfully`
    });
    
    logger.info(`User logged in: ${user.username}`);
    
    return {
      user: sanitizeUser(user),
      accessToken,
      refreshToken
    };
  } catch (error) {
    logger.error('Login error:', error);
    throw error;
  }
};

// Refresh access token
const refreshAccessToken = async (refreshToken) => {
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    
    if (decoded.type !== 'refresh') {
      throw new AuthenticationError('Invalid refresh token');
    }
    
    const user = await User.findById(decoded.userId);
    
    if (!user || !user.isActive) {
      throw new AuthenticationError('User not found or inactive');
    }
    
    const newAccessToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || '24h' }
    );
    
    return newAccessToken;
  } catch (error) {
    throw new AuthenticationError('Invalid or expired refresh token');
  }
};

// Logout user
const logout = async (userId, ipAddress, userAgent) => {
  try {
    const user = await User.findById(userId);
    
    if (user) {
      await AuditLog.create({
        userId: user._id,
        userRole: user.role,
        action: CONSTANTS.AUDIT_ACTIONS.USER_LOGOUT,
        entityType: 'user',
        entityId: user._id,
        ipAddress,
        userAgent,
        notes: `User ${user.username} logged out`
      });
      
      logger.info(`User logged out: ${user.username}`);
    }
    
    return true;
  } catch (error) {
    logger.error('Logout error:', error);
    throw error;
  }
};

module.exports = {
  register,
  login,
  refreshAccessToken,
  logout
};
