/**
 * Returns a safe user object for API responses (never includes password).
 */
function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    profilePic: user.profilePic,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

module.exports = formatUser;
