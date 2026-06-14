const mongoose = require('mongoose');
const { Message, User } = require('../models');

const USER_FIELDS = 'name email profilePic';
const DEFAULT_LIMIT = 30;

function assertValidObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error(`Invalid ${label}`);
    error.statusCode = 400;
    throw error;
  }
}

function conversationFilter(userId, otherUserId) {
  return {
    $or: [
      { sender: userId, receiver: otherUserId },
      { sender: otherUserId, receiver: userId },
    ],
  };
}

async function sendMessage(senderId, receiverId, payload = {}) {
  assertValidObjectId(senderId, 'sender ID');
  assertValidObjectId(receiverId, 'receiver ID');

  const { content = '', type = 'text', imageUrl = null } = payload;

  if (senderId === receiverId) {
    const error = new Error('You cannot message yourself');
    error.statusCode = 400;
    throw error;
  }

  const receiver = await User.findById(receiverId).select(USER_FIELDS);

  if (!receiver) {
    const error = new Error('Receiver not found');
    error.statusCode = 404;
    throw error;
  }

  const message = await Message.create({
    sender: senderId,
    receiver: receiverId,
    type,
    content: type === 'text' ? String(content).trim() : content,
    imageUrl: type === 'image' ? imageUrl : null,
  });

  await message.populate([
    { path: 'sender', select: USER_FIELDS },
    { path: 'receiver', select: USER_FIELDS },
    { path: 'reactions.user', select: 'name' },
  ]);

  return message;
}

async function getConversation(userId, otherUserId, { limit = DEFAULT_LIMIT, before } = {}) {
  assertValidObjectId(userId, 'user ID');
  assertValidObjectId(otherUserId, 'other user ID');

  const otherUser = await User.findById(otherUserId).select(USER_FIELDS);

  if (!otherUser) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  const pageSize = Math.min(Number(limit) || DEFAULT_LIMIT, 50);
  const filter = conversationFilter(userId, otherUserId);

  if (before) {
    filter.createdAt = { $lt: new Date(before) };
  }

  const messages = await Message.find(filter)
    .sort({ createdAt: -1 })
    .limit(pageSize + 1)
    .populate('sender', USER_FIELDS)
    .populate('receiver', USER_FIELDS)
    .populate('reactions.user', 'name');

  const hasMore = messages.length > pageSize;
  const page = hasMore ? messages.slice(0, pageSize) : messages;

  return {
    messages: page.reverse(),
    hasMore,
    nextCursor: hasMore ? page[0]?.createdAt?.toISOString() : null,
  };
}

async function markConversationAsRead(userId, otherUserId) {
  assertValidObjectId(userId, 'user ID');
  assertValidObjectId(otherUserId, 'other user ID');

  const unread = await Message.find({
    sender: otherUserId,
    receiver: userId,
    readAt: null,
  }).select('_id');

  if (unread.length === 0) return [];

  const readAt = new Date();

  await Message.updateMany(
    { _id: { $in: unread.map((m) => m._id) } },
    { $set: { readAt } }
  );

  return unread.map((m) => ({
    id: m._id.toString(),
    readAt,
  }));
}

async function toggleReaction(messageId, userId, emoji) {
  assertValidObjectId(messageId, 'message ID');
  assertValidObjectId(userId, 'user ID');

  if (!emoji || typeof emoji !== 'string') {
    const error = new Error('Emoji is required');
    error.statusCode = 400;
    throw error;
  }

  const message = await Message.findById(messageId);

  if (!message) {
    const error = new Error('Message not found');
    error.statusCode = 404;
    throw error;
  }

  const isParticipant =
    message.sender.toString() === userId || message.receiver.toString() === userId;

  if (!isParticipant) {
    const error = new Error('Not allowed to react to this message');
    error.statusCode = 403;
    throw error;
  }

  const existingIndex = message.reactions.findIndex(
    (r) => r.user.toString() === userId && r.emoji === emoji
  );

  if (existingIndex >= 0) {
    message.reactions.splice(existingIndex, 1);
  } else {
    const userReactionIndex = message.reactions.findIndex(
      (r) => r.user.toString() === userId
    );
    if (userReactionIndex >= 0) {
      message.reactions[userReactionIndex].emoji = emoji;
    } else {
      message.reactions.push({ emoji, user: userId });
    }
  }

  await message.save();
  await message.populate([
    { path: 'sender', select: USER_FIELDS },
    { path: 'receiver', select: USER_FIELDS },
    { path: 'reactions.user', select: 'name' },
  ]);

  return message;
}

module.exports = {
  sendMessage,
  getConversation,
  markConversationAsRead,
  toggleReaction,
};
