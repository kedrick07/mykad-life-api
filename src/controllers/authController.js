const { authService } = require('../services');
const { setAuthCookie, clearAuthCookie } = require('../middleware/auth');
const { getClientIp } = require('../utils/helpers');
const logger = require('../utils/logger');

// Register new user
const register = async (req, res, next) => {
  try {
    const ipAddress = getClientIp(req);
    const userAgent = req.get('user-agent');
    
    const user = await authService.register(req.body, ipAddress, userAgent);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

// Login user
const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const ipAddress = getClientIp(req);
    const userAgent = req.get('user-agent');
    
    const { user, accessToken, refreshToken } = await authService.login(
      username,
      password,
      ipAddress,
      userAgent
    );
    
    // Set HTTP-only cookie
    setAuthCookie(res, accessToken);
    
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user,
        refreshToken // Client can store this for token refresh
      }
    });
  } catch (error) {
    next(error);
  }
};

// Refresh access token
const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        error: 'Refresh token is required'
      });
    }
    
    const newAccessToken = await authService.refreshAccessToken(refreshToken);
    
    // Set new cookie
    setAuthCookie(res, newAccessToken);
    
    res.json({
      success: true,
      message: 'Token refreshed successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Logout user
const logout = async (req, res, next) => {
  try {
    const ipAddress = getClientIp(req);
    const userAgent = req.get('user-agent');
    
    await authService.logout(req.userId, ipAddress, userAgent);
    
    // Clear cookie
    clearAuthCookie(res);
    
    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    next(error);
  }
};

// Get current user profile
const getProfile = async (req, res, next) => {
  try {
    res.json({
      success: true,
      data: { user: req.user }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  getProfile
};
