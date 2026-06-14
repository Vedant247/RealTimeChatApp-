function formatUserRef(user) {
  if (!user) return null;

  return {
    id: user._id?.toString?.() ?? user.id,
    name: user.name,
    email: user.email,
    profilePic: user.profilePic ?? null,
  };
}

function formatReactions(reactions = []) {
  return reactions.map((r) => ({
    emoji: r.emoji,
    userId: r.user?._id?.toString?.() ?? r.user?.toString?.(),
    userName: r.user?.name ?? null,
    createdAt: r.createdAt,
  }));
}

function formatMessage(message) {
  return {
    id: message._id.toString(),
    sender: formatUserRef(message.sender),
    receiver: formatUserRef(message.receiver),
    type: message.type || 'text',
    content: message.content || '',
    imageUrl: message.imageUrl || null,
    readAt: message.readAt || null,
    reactions: formatReactions(message.reactions),
    createdAt: message.createdAt,
    updatedAt: message.updatedAt,
  };
}

module.exports = formatMessage;
