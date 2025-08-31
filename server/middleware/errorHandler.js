// server/middleware/errorHandler.js
const config = require('../config/config');

class AppError extends Error {
  constructor(message, statusCode, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Handle SQLite specific errors
const handleSQLiteError = (error) => {
  console.error('SQLite Error:', error);

  // Constraint errors
  if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    const field = error.message.includes('phone_number') ? 'phone_number' : 'field';
    return new AppError(`Duplicate value for ${field}. This ${field} already exists.`, 409);
  }
  
  if (error.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    return new AppError('Invalid reference. The referenced record does not exist.', 400);
  }
  
  if (error.code === 'SQLITE_CONSTRAINT_CHECK') {
    return new AppError('Data validation failed. Please check your input values.', 400);
  }
  
  if (error.code === 'SQLITE_CONSTRAINT_NOTNULL') {
    const field = error.message.match(/(\w+)\.(\w+)/);
    const fieldName = field ? field[2] : 'field';
    return new AppError(`${fieldName} is required and cannot be empty.`, 400);
  }

  // Database connection errors
  if (error.code === 'SQLITE_CANTOPEN') {
    return new AppError('Database connection failed. Please try again later.', 500);
  }

  if (error.code === 'SQLITE_BUSY') {
    return new AppError('Database is busy. Please try again in a moment.', 503);
  }

  if (error.code === 'SQLITE_CORRUPT') {
    return new AppError('Database integrity error. Please contact support.', 500);
  }

  // Generic SQLite error
  return new AppError('Database operation failed. Please try again.', 500);
};

// Handle Joi validation errors
const handleJoiError = (error) => {
  const details = error.details.map(detail => ({
    field: detail.path.join('.'),
    message: detail.message,
    value: detail.context?.value
  }));

  return {
    success: false,
    error: 'Validation failed',
    details,
    statusCode: 400
  };
};

// Handle different types of errors
const handleCastError = (error) => {
  return new AppError(`Invalid data format: ${error.path}`, 400);
};

const handleDuplicateFieldsError = (error) => {
  const field = Object.keys(error.keyValue)[0];
  return new AppError(`Duplicate ${field}. Please use another value.`, 409);
};

const handleValidationError = (error) => {
  const errors = Object.values(error.errors).map(err => err.message);
  return new AppError(`Invalid input data: ${errors.join('. ')}`, 400);
};

const handleJWTError = () => {
  return new AppError('Invalid token. Please log in again.', 401);
};

const handleJWTExpiredError = () => {
  return new AppError('Your token has expired. Please log in again.', 401);
};

// Send error response in development
const sendErrorDev = (err, req, res) => {
  // API errors
  if (req.originalUrl.startsWith('/api')) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      status: err.status,
      stack: err.stack,
      details: err.details || null
    });
  }

  // Rendered website errors (if applicable)
  console.error('ERROR:', err);
  return res.status(err.statusCode).json({
    success: false,
    error: 'Something went wrong!',
    message: err.message
  });
};

// Send error response in production
const sendErrorProd = (err, req, res) => {
  // API errors
  if (req.originalUrl.startsWith('/api')) {
    // Operational, trusted error: send message to client
    if (err.isOperational) {
      return res.status(err.statusCode).json({
        success: false,
        error: err.message,
        ...(err.details && { details: err.details })
      });
    }

    // Programming or other unknown error: don't leak error details
    console.error('ERROR:', err);
    return res.status(500).json({
      success: false,
      error: 'Something went wrong on our end. Please try again later.'
    });
  }

  // Rendered website errors (if applicable)
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message
    });
  }

  // Programming or other unknown error: don't leak error details
  console.error('ERROR:', err);
  return res.status(500).json({
    success: false,
    error: 'Something went wrong!'
  });
};

// Rate limiting error
const handleRateLimitError = (req, res) => {
  return res.status(429).json({
    success: false,
    error: 'Too many requests from this IP. Please try again later.',
    retryAfter: req.rateLimit?.resetTime || '15 minutes'
  });
};

// Main error handling middleware
const globalErrorHandler = (err, req, res, next) => {
  // Set default values
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Log error for debugging
  if (config.NODE_ENV === 'development') {
    console.error('🚨 Error Details:');
    console.error('Status:', err.statusCode);
    console.error('Message:', err.message);
    console.error('Stack:', err.stack);
  } else {
    console.error('🚨 Production Error:', {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      statusCode: err.statusCode,
      message: err.message,
      isOperational: err.isOperational
    });
  }

  let error = { ...err };
  error.message = err.message;

  // Handle specific error types
  if (err.name === 'ValidationError') error = handleValidationError(error);
  if (err.code === 11000) error = handleDuplicateFieldsError(error);
  if (err.name === 'CastError') error = handleCastError(error);
  if (err.name === 'JsonWebTokenError') error = handleJWTError();
  if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();
  
  // Handle Joi validation errors
  if (err.isJoi) {
    const joiError = handleJoiError(err);
    return res.status(joiError.statusCode).json(joiError);
  }

  // Handle SQLite errors
  if (err.code && err.code.startsWith('SQLITE_')) {
    error = handleSQLiteError(err);
  }

  // Send appropriate error response
  if (config.NODE_ENV === 'development') {
    sendErrorDev(error, req, res);
  } else {
    sendErrorProd(error, req, res);
  }
};

// 404 handler for unmatched routes
const notFoundHandler = (req, res, next) => {
  const error = new AppError(`Can't find ${req.originalUrl} on this server!`, 404);
  next(error);
};

// Async error handler wrapper
const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Graceful shutdown handler
const gracefulShutdown = (server) => {
  const shutdown = (signal) => {
    console.log(`\n🔄 ${signal} received. Starting graceful shutdown...`);
    
    server.close((err) => {
      if (err) {
        console.error('❌ Error during server shutdown:', err);
        process.exit(1);
      }
      
      console.log('✅ HTTP server closed.');
      
      // Close database connection
      const database = require('../config/database');
      if (database && typeof database.close === 'function') {
        database.close()
          .then(() => {
            console.log('✅ Database connection closed.');
            process.exit(0);
          })
          .catch((error) => {
            console.error('❌ Error closing database:', error);
            process.exit(1);
          });
      } else {
        process.exit(0);
      }
    });
  };

  // Handle different shutdown signals
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  
  // Handle uncaught exceptions
  process.on('uncaughtException', (err) => {
    console.error('💥 UNCAUGHT EXCEPTION! Shutting down...');
    console.error('Name:', err.name);
    console.error('Message:', err.message);
    console.error('Stack:', err.stack);
    process.exit(1);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err) => {
    console.error('💥 UNHANDLED REJECTION! Shutting down...');
    console.error('Name:', err.name);
    console.error('Message:', err.message);
    server.close(() => {
      process.exit(1);
    });
  });
};

// Request logger middleware for errors
const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  // Override res.json to log response
  const originalJson = res.json;
  res.json = function(data) {
    const duration = Date.now() - start;
    
    // Log failed requests
    if (res.statusCode >= 400) {
      console.error(`❌ ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);
      console.error('Request body:', JSON.stringify(req.body, null, 2));
      console.error('Response:', JSON.stringify(data, null, 2));
    }
    
    return originalJson.call(this, data);
  };
  
  next();
};

// Validation error formatter for consistent error responses
const formatError = (message, statusCode = 500, details = null) => {
  return {
    success: false,
    error: message,
    statusCode,
    timestamp: new Date().toISOString(),
    ...(details && { details })
  };
};

module.exports = {
  AppError,
  globalErrorHandler,
  notFoundHandler,
  catchAsync,
  gracefulShutdown,
  requestLogger,
  formatError,
  handleRateLimitError
};
