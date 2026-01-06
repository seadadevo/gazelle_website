const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const compression = require('compression');

const config = require('./src/config');
const { errorHandler, notFound, apiLimiter } = require('./src/middleware');
const {
  authRoutes,
  dashboardRoutes,
  productRoutes,
  categoryRoutes,
  collectionRoutes,
  orderRoutes,
  customerRoutes,
  userRoutes,
} = require('./src/routes');

const app = express();

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// 1) GLOBAL MIDDLEWARE

// Security HTTP headers
app.use(helmet());

// CORS Configuration
app.use(
  cors({
    origin: config.cors.origin,
    credentials: config.cors.credentials,
  })
);

// Development logging
if (config.server.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parser
app.use(cookieParser());

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Compression
app.use(compression());

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// 2) API ROUTES

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'النظام يعمل بشكل صحيح',
    timestamp: new Date().toISOString(),
    environment: config.server.nodeEnv,
  });
});

// API welcome
app.get('/api', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'مرحباً بك في لوحة تحكم متجر الأزياء',
    version: '1.0.0',
    documentation: '/api/docs',
  });
});

// Rate limiting for API routes
app.use('/api', apiLimiter);

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/users', userRoutes);

// 3) ERROR HANDLING

// Handle undefined routes
app.all('*', notFound);

// Global error handler
app.use(errorHandler);

module.exports = app;
