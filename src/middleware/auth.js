// src/middleware/auth.js
const { verifyAccessToken } = require('../config/jwt');

/**
 * protect — verifies the Bearer access token and attaches
 * the decoded user payload to req.user
 */
const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        status: 'error',
        message: 'No token provided. Please log in.',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    // Attach user payload to request (no password included in JWT)
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        status: 'error',
        code: 'TOKEN_EXPIRED',
        message: 'Access token has expired. Please refresh your token.',
      });
    }
    return res.status(401).json({
      status: 'error',
      code: 'TOKEN_INVALID',
      message: 'Invalid token. Please log in again.',
    });
  }
};

/**
 * restrictTo — authorization middleware factory.
 * Usage: restrictTo('Admin', 'Premium_User')
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'You must be logged in to access this resource.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: `Access denied. This endpoint requires one of: [${roles.join(', ')}]. Your role: ${req.user.role}`,
      });
    }

    next();
  };
};

module.exports = { protect, restrictTo };
