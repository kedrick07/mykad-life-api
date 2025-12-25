const Joi = require('joi');

// User validation schemas
const userSchemas = {
  register: Joi.object({
    username: Joi.string().min(3).max(30).lowercase().required(),
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().min(8).max(128).required(),
    role: Joi.string().valid('registration_officer', 'jpn_officer', 'jpn_admin').required(),
    assignedVillage: Joi.string().when('role', {
      is: 'registration_officer',
      then: Joi.required(),
      otherwise: Joi.optional()
    }),
    assignedDistrict: Joi.string().when('role', {
      is: Joi.valid('jpn_officer', 'jpn_admin'),
      then: Joi.required(),
      otherwise: Joi.optional()
    }),
    preferredLanguage: Joi.string().valid('en', 'ms', 'semai', 'temiar', 'jakun', 'temuan', 'batek', 'jahai', 'lanoh', 'semelai', 'temoq').default('ms'),
    preferredDialect: Joi.string().valid('semai', 'temiar', 'jakun', 'temuan', 'batek', 'jahai', 'lanoh', 'semelai', 'temoq', 'ms', 'en').default('ms')
  }),
  
  login: Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required()
  }),
  
  update: Joi.object({
    email: Joi.string().email().lowercase(),
    preferredLanguage: Joi.string().valid('en', 'ms', 'semai', 'temiar', 'jakun', 'temuan', 'batek', 'jahai', 'lanoh', 'semelai', 'temoq'),
    preferredDialect: Joi.string().valid('semai', 'temiar', 'jakun', 'temuan', 'batek', 'jahai', 'lanoh', 'semelai', 'temoq', 'ms', 'en'),
    isActive: Joi.boolean()
  }).min(1)
};

// Case validation schemas
const caseSchemas = {
  create: Joi.object({
    motherNric: Joi.string().pattern(/^\d{6}-\d{2}-\d{4}$/).required(),
    motherName: Joi.string().min(2).max(100).required(),
    fatherNric: Joi.string().pattern(/^\d{6}-\d{2}-\d{4}$/).optional(),
    fatherName: Joi.string().min(2).max(100).optional(),
    skipFather: Joi.boolean().default(false),
    babySex: Joi.string().valid('male', 'female').required(),
    babyWeight: Joi.number().min(0.5).max(10).required(),
    babyBirthDate: Joi.date().max('now').required(),
    babyBirthTime: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
    babyComplications: Joi.boolean().default(false),
    babyComplicationsText: Joi.string().max(500).optional(),
    kigCode: Joi.string().required(),
    recordingDialect: Joi.string().valid('semai', 'temiar', 'jakun', 'temuan', 'batek', 'jahai', 'lanoh', 'semelai', 'temoq', 'ms', 'en').required(),
    gpsLatitude: Joi.number().min(-90).max(90).required(),
    gpsLongitude: Joi.number().min(-180).max(180).required()
  }),
  
  update: Joi.object({
    status: Joi.string().valid('draft', 'submitted', 'pending_jpn', 'pending_info', 'approved', 'rejected'),
    jpnReviewNotes: Joi.string().max(1000),
    rejectionReason: Joi.string().max(500)
  }).min(1)
};

// KIG validation schemas
const kigSchemas = {
  create: Joi.object({
    code: Joi.string().pattern(/^[A-Z]{3}-[A-Z]+(-[0-9]{3})?$/).required(),
    villageName: Joi.string().min(2).max(100).required(),
    stateCode: Joi.string().valid('JHR', 'KDH', 'KTN', 'KUL', 'LBN', 'MLK', 'NSN', 'PHG', 'PJY', 'PLS', 'PNG', 'PRK', 'SBH', 'SGR', 'SWK', 'TRG').required(),
    centerLatitude: Joi.number().min(-90).max(90).required(),
    centerLongitude: Joi.number().min(-180).max(180).required(),
    primaryDialects: Joi.array().items(Joi.string().valid('semai', 'temiar', 'jakun', 'temuan', 'batek', 'jahai', 'lanoh', 'semelai', 'temoq', 'ms', 'en')),
    estimatedPopulation: Joi.number().min(0).optional()
  })
};

module.exports = {
  userSchemas,
  caseSchemas,
  kigSchemas
};
