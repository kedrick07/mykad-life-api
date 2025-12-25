const { ValidationError } = require('../utils/errors');
const logger = require('../utils/logger');

// Validate request body/query/params against Joi schema
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false, // Show all errors
      stripUnknown: true // Remove unknown fields
    });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      logger.warn('Validation error:', { errors, user: req.user?.username });
      
      return next(new ValidationError(JSON.stringify(errors)));
    }
    
    // Replace request data with validated data
    req[property] = value;
    next();
  };
};

module.exports = { validate };
