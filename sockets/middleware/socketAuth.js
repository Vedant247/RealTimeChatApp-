const { User } = require('../../models');
const verifyToken = require('../../utils/verifyToken');

/**
 * Authenticates the socket handshake using JWT from auth.token.
 */
async function socketAuth(socket, next) {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('Authentication required'));
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id).select('name email profilePic');

    if (!user) {
      return next(new Error('User not found'));
    }

    socket.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      profilePic: user.profilePic,
    };

    next();
  } catch (err) {
    next(new Error(err.message || 'Authentication failed'));
  }
}

module.exports = socketAuth;
