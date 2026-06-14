const { User } = require('../models');
const onlineUsers = require('../sockets/services/onlineUsers.service');
const asyncHandler = require('../middleware/asyncHandler');

const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ _id: { $ne: req.user._id } })
    .select('name email profilePic')
    .sort({ name: 1 });

  res.status(200).json({
    success: true,
    data: {
      users: users.map((user) => ({
        userId: user._id.toString(),
        name: user.name,
        email: user.email,
        profilePic: user.profilePic,
        isOnline: onlineUsers.isOnline(user._id.toString()),
      })),
    },
  });
});

module.exports = { getUsers };
