const { User } = require('../models');
const AppError = require('../middleware/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const formatUser = require('../utils/formatUser');
const generateToken = require('../utils/generateToken');
const getEmailLookupVariants = require('../utils/normalizeEmail').getEmailLookupVariants;

const INVALID_CREDENTIALS = 'Invalid email or password';

const register = asyncHandler(async (req, res) => {
  const { name, email, password, profilePic } = req.body;

  const user = await User.create({
    name,
    email,
    password,
    ...(profilePic !== undefined && { profilePic }),
  });

  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: {
      user: formatUser(user),
      token,
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { password } = req.body;
  const emailVariants = getEmailLookupVariants(req.body.email);

  const user = await User.findOne({ email: { $in: emailVariants } }).select('+password');

  if (!user) {
    throw new AppError(INVALID_CREDENTIALS, 401);
  }

  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    throw new AppError(INVALID_CREDENTIALS, 401);
  }

  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: formatUser(user),
      token,
    },
  });
});

module.exports = {
  register,
  login,
};
