const { User } = require('../models');
const AppError = require('./AppError');
const asyncHandler = require('./asyncHandler');
const extractBearerToken = require('../utils/extractBearerToken');
const verifyToken = require('../utils/verifyToken');

/**
 * Protects routes: requires a valid Bearer JWT and attaches the user to req.user.
 */
const protect = asyncHandler(async (req, res, next) => {
  const token = extractBearerToken(req);

  if (!token) {
    throw new AppError('Not authorized, no token provided', 401);
  }

  const decoded = verifyToken(token);

  const user = await User.findById(decoded.id);

  if (!user) {
    throw new AppError('Not authorized, user not found', 401);
  }

  req.user = user;
  next();
});

module.exports = {
  protect,
};
