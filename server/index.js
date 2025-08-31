// server/index.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const compression = require('compression');

// Import configuration and middleware
const config = require('./config/config');
const database = require('./config/database');
const { 
  globalErrorHandler, 
  notFoundHandler, 
  gracefulShutdown,
  requestLogger,
  AppError 
} = require('./middleware/errorHandler');

// Import routes
const customerRoutes = require('./routes/customerRoutes');
const addressRoutes = require('./routes/addressRoutes');

// Create Express application
const app = express();

// Trust proxy (important for rate limiting and IP detection)
app.set('trust proxy', 1);

// Security middleware
if (config.ENABLE_HELMET) {
  app.use(helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
  }));
}

// CORS configuration
if (config.ENABLE_CORS) {
  const corsOptions = {
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);
      
      if (config.ALLOWED_ORIGINS.includes(origin)) {
        callback(null, true);
      } else {
        callback(new AppError('Not allowed by CORS', 403));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Origin',
      'X-Requested-With',
      'Content-Type',
      'Accept',
      'Authorization',
      'X-API-Key'
    ],
    exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
    maxAge: 86400 // 24 hours
  };
  
  app.use(cors(corsOptions));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW,
  max: config.RATE_LIMIT_MAX,
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: Math.ceil(config.RATE_LIMIT_WINDOW / 1000 / 60) + ' minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: 'Too many requests from this IP, please try again later.',
      retryAfter: Math.ceil(config.RATE_LIMIT_WINDOW / 1000 / 60) + ' minutes'
    });
  }
});

// Apply rate limiting to API routes
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ 
  limit: config.MAX_FILE_SIZE,
  type: 'application/json'
}));
app.use(express.urlencoded({ 
  extended: true, 
  limit: config.MAX_FILE_SIZE,
  type: 'application/x-www-form-urlencoded'
}));

// Compression middleware
app.use(compression());

// Logging middleware
if (config.ENABLE_MORGAN && config.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else if (config.ENABLE_MORGAN) {
  app.use(morgan('combined'));
}

// Custom request logger for errors
if (config.NODE_ENV === 'development') {
  app.use(requestLogger);
}

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Check database connection
    const dbHealthy = await database.healthCheck();
    
    const healthCheck = {
      success: true,
      message: 'Server is healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: config.NODE_ENV,
      version: process.env.npm_package_version || '1.0.0',
      database: dbHealthy ? 'connected' : 'disconnected',
      memory: process.memoryUsage(),
      pid: process.pid
    };
    
    res.status(200).json(healthCheck);
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'Server is unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// API info endpoint
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'Customer Management API',
    version: config.API_VERSION,
    endpoints: {
      customers: '/api/customers',
      addresses: '/api/addresses',
      health: '/health',
      documentation: '/api/docs'
    },
    timestamp: new Date().toISOString()
  });
});

// Mount API routes
app.use(`${config.API_PREFIX}/customers`, customerRoutes);
app.use(`${config.API_PREFIX}/addresses`, addressRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Customer Management API',
    version: config.API_VERSION,
    documentation: '/api',
    health: '/health',
    timestamp: new Date().toISOString()
  });
});

// Handle favicon requests
app.get('/favicon.ico', (req, res) => {
  res.status(204).send();
});

// Catch 404 errors for undefined routes
app.all('*', notFoundHandler);

// Global error handling middleware (must be last)
app.use(globalErrorHandler);

// Start server
const server = app.listen(config.PORT, () => {
  console.log('');
  console.log('🚀 ===============================================');
  console.log('🚀  Customer Management API Server Started');
  console.log('🚀 ===============================================');
  console.log(`🌟 Environment: ${config.NODE_ENV}`);
  console.log(`🌐 Server: http://localhost:${config.PORT}`);
  console.log(`📚 API: http://localhost:${config.PORT}/api`);
  console.log(`❤️  Health: http://localhost:${config.PORT}/health`);
  console.log('🚀 ===============================================');
  
  // Log configuration in development
  if (config.NODE_ENV === 'development') {
    console.log('');
    console.log('⚙️  Configuration:');
    console.log(`   - CORS: ${config.ENABLE_CORS ? '✅ Enabled' : '❌ Disabled'}`);
    console.log(`   - Helmet: ${config.ENABLE_HELMET ? '✅ Enabled' : '❌ Disabled'}`);
    console.log(`   - Morgan: ${config.ENABLE_MORGAN ? '✅ Enabled' : '❌ Disabled'}`);
    console.log(`   - Rate Limit: ${config.RATE_LIMIT_MAX} requests per ${config.RATE_LIMIT_WINDOW / 1000 / 60} minutes`);
    console.log(`   - Allowed Origins: ${config.ALLOWED_ORIGINS.join(', ')}`);
    console.log('');
  }
});

// Handle server errors
server.on('error', (error) => {
  if (error.syscall !== 'listen') {
    throw error;
  }

  const bind = typeof config.PORT === 'string'
    ? 'Pipe ' + config.PORT
    : 'Port ' + config.PORT;

  switch (error.code) {
    case 'EACCES':
      console.error(`❌ ${bind} requires elevated privileges`);
      process.exit(1);
      break;
    case 'EADDRINUSE':
      console.error(`❌ ${bind} is already in use`);
      process.exit(1);
      break;
    default:
      throw error;
  }
});

// Setup graceful shutdown
gracefulShutdown(server);

// Export app for testing
module.exports = { app, server };
