const morgan = require('morgan');
const logger = require('../utils/logger');

// Custom morgan format
morgan.token('user', (req) => req.user?.username || 'anonymous');

// Morgan stream
const stream = {
  write: (message) => {
    logger.info(message.trim());
  }
};

// Development logging format
const devLogger = morgan(
  ':method :url :status :response-time ms - :user',
  { stream }
);

// Production logging format
const prodLogger = morgan(
  ':remote-addr - :user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent"',
  { stream }
);

const requestLogger = process.env.NODE_ENV === 'production' ? prodLogger : devLogger;

module.exports = requestLogger;
