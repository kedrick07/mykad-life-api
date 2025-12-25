require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const { connectDB, validateEnv, corsOptions } = require('./config');
const cors = require('cors');
const { 
  requestLogger, 
  sanitizeData, 
  sanitizeInput, 
  errorHandler, 
  notFound 
} = require('./middleware');
const routes = require('./routes');
const logger = require('./utils/logger');

// Validate environment variables
validateEnv();

const app = express();

// Security middleware
app.use(helmet());
app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Sanitization
app.use(sanitizeData);
app.use(sanitizeInput);

// Logging
app.use(requestLogger);

// Root health check
app.get('/health', (req, res) => {
  res.json({ 
    success: true,
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    service: 'MyKad L.I.F.E. API'
  });
});

// API routes
app.use('/api', routes);

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    logger.info(`🚀 Server running on port ${PORT}`);
    logger.info(`📍 Environment: ${process.env.NODE_ENV}`);
    logger.info(`🔗 Health check: http://localhost:${PORT}/health`);
    logger.info(`🔗 API: http://localhost:${PORT}/api`);
  });
}).catch(error => {
  logger.error('Failed to start server:', error);
  process.exit(1);
});

module.exports = app;
