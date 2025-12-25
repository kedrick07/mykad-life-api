const { User } = require('../models');
const { NotFoundError, ValidationError } = require('../utils/errors');
const { sanitizeUser } = require('../utils/helpers');
const logger = require('../utils/logger');

// Get all users (Admin only)
const getAllUsers = async (req, res, next) => {
  try {
    const { role, isActive, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    const skip = (page - 1) * limit;
    
    const [users, total] = await Promise.all([
      User.find(query)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(query)
    ]);
    
    res.json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get user by ID (Admin only)
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    
    if (!user) {
      throw new NotFoundError('User not found');
    }
    
    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

// Update user (Admin only or self)
const updateUser = async (req, res, next) => {
  try {
    const userId = req.params.id;
    
    // Users can only update themselves unless they're admin
    if (req.user.role !== 'jpn_admin' && req.userId.toString() !== userId) {
      throw new ValidationError('You can only update your own profile');
    }
    
    // Don't allow role changes unless admin
    if (req.body.role && req.user.role !== 'jpn_admin') {
      delete req.body.role;
    }
    
    const user = await User.findByIdAndUpdate(
      userId,
      req.body,
      { new: true, runValidators: true }
    ).select('-passwordHash');
    
    if (!user) {
      throw new NotFoundError('User not found');
    }
    
    logger.info(`User updated: ${user.username}`);
    
    res.json({
      success: true,
      message: 'User updated successfully',
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

// Deactivate user (Admin only)
const deactivateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    ).select('-passwordHash');
    
    if (!user) {
      throw new NotFoundError('User not found');
    }
    
    logger.info(`User deactivated: ${user.username}`);
    
    res.json({
      success: true,
      message: 'User deactivated successfully',
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

// Reactivate user (Admin only)
const reactivateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: true },
      { new: true }
    ).select('-passwordHash');
    
    if (!user) {
      throw new NotFoundError('User not found');
    }
    
    logger.info(`User reactivated: ${user.username}`);
    
    res.json({
      success: true,
      message: 'User reactivated successfully',
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deactivateUser,
  reactivateUser
};
