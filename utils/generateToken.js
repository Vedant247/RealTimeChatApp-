const jwt = require('jsonwebtoken');
const config = require('../config');

function generateToken(userId) {
  if (!config.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign({ id: userId }, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN,
  });
}

module.exports = generateToken;
