const jwt = require('jsonwebtoken');
const config = require('../config');
const AppError = require('../middleware/AppError');

/**
 * Verifies a JWT and returns the decoded payload.
 * @throws {AppError} 401 for invalid/expired tokens, 500 if JWT_SECRET is missing
 */
function verifyToken(token) {
  if (!config.JWT_SECRET) {
    throw new AppError('Authentication is not configured', 500);
  }

  try {
    return jwt.verify(token, config.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Not authorized, token expired', 401);
    }

    throw new AppError('Not authorized, invalid token', 401);
  }
}

module.exports = verifyToken;
