const jwt = require('jsonwebtoken');
const User = require('../models/User.model');

/**
 * Authenticate: Extract JWT from httpOnly cookie, verify, attach req.user
 */
const authenticate = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
        code: 'NO_TOKEN',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('+passwordHash');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Session invalid.',
        code: 'USER_NOT_FOUND',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account has been deactivated. Contact admin.',
        code: 'ACCOUNT_DEACTIVATED',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.',
        code: 'TOKEN_EXPIRED',
      });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. Please log in again.',
        code: 'INVALID_TOKEN',
      });
    }
    next(error);
  }
};

/**
 * First-login guard: Returns 403 if user hasn't changed their default password.
 * Applied to all routes except /change-password.
 */
const requirePasswordChanged = (req, res, next) => {
  if (req.user && req.user.isFirstLogin) {
    return res.status(403).json({
      success: false,
      message: 'You must change your password before accessing this resource.',
      mustChangePassword: true,
      code: 'FIRST_LOGIN',
    });
  }
  next();
};

module.exports = { authenticate, requirePasswordChanged };
