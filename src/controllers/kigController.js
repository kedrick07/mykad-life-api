const { KIG } = require('../models');
const { NotFoundError } = require('../utils/errors');
const logger = require('../utils/logger');

// Get all KIG codes
const getAllKIG = async (req, res, next) => {
  try {
    const { stateCode, isActive = true } = req.query;
    
    const query = { isActive };
    if (stateCode) query.stateCode = stateCode;
    
    const kigs = await KIG.find(query).sort({ stateCode: 1, villageName: 1 });
    
    res.json({
      success: true,
      data: { kigs, total: kigs.length }
    });
  } catch (error) {
    next(error);
  }
};

// Get KIG by code
const getKIGByCode = async (req, res, next) => {
  try {
    const kig = await KIG.findOne({ code: req.params.code });
    
    if (!kig) {
      throw new NotFoundError('KIG code not found');
    }
    
    res.json({
      success: true,
      data: { kig }
    });
  } catch (error) {
    next(error);
  }
};

// Create new KIG (Admin only)
const createKIG = async (req, res, next) => {
  try {
    const kig = await KIG.create(req.body);
    
    logger.info(`KIG created: ${kig.code}`);
    
    res.status(201).json({
      success: true,
      message: 'KIG code created successfully',
      data: { kig }
    });
  } catch (error) {
    next(error);
  }
};

// Update KIG (Admin only)
const updateKIG = async (req, res, next) => {
  try {
    const kig = await KIG.findOneAndUpdate(
      { code: req.params.code },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!kig) {
      throw new NotFoundError('KIG code not found');
    }
    
    logger.info(`KIG updated: ${kig.code}`);
    
    res.json({
      success: true,
      message: 'KIG code updated successfully',
      data: { kig }
    });
  } catch (error) {
    next(error);
  }
};

// Get KIG by geolocation (find nearest settlement)
const getKIGByLocation = async (req, res, next) => {
  try {
    const { latitude, longitude, maxDistance = 10000 } = req.query; // maxDistance in meters
    
    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        error: 'latitude and longitude are required'
      });
    }
    
    const kigs = await KIG.find({
      geometry: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(maxDistance)
        }
      }
    }).limit(5);
    
    res.json({
      success: true,
      data: { kigs, total: kigs.length }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllKIG,
  getKIGByCode,
  createKIG,
  updateKIG,
  getKIGByLocation
};
