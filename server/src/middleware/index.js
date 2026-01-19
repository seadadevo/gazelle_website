const { verifyToken, restrictTo, optionalAuth } = require('./auth');
const { errorHandler, notFound } = require('./errorHandler');
const { apiLimiter, authLimiter, passwordResetLimiter } = require('./rateLimiter');

module.exports = {
  // Auth middleware
  verifyToken,
  restrictTo,
  optionalAuth,

  // Error handling
  errorHandler,
  notFound,

  // Rate limiting
  apiLimiter,
  authLimiter,
  passwordResetLimiter,
};
