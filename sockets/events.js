/**
 * Central registry of Socket.IO event names.
 * Keeps server and client in sync and avoids typos.
 */
module.exports = {
  // Connection lifecycle
  CONNECTION_ACK: 'connection:ack',
  CONNECTION_ERROR: 'connection:error',

  // Presence / online users
  USERS_GET_ONLINE: 'users:getOnline',
  USERS_ONLINE: 'users:online',
  USER_ONLINE: 'user:online',
  USER_OFFLINE: 'user:offline',

  // One-to-one messaging
  MESSAGE_SEND: 'message:send',
  MESSAGE_NEW: 'message:new',
  MESSAGE_ERROR: 'message:error',
  MESSAGES_GET_HISTORY: 'messages:getHistory',
  MESSAGES_HISTORY: 'messages:history',

  // Typing
  TYPING_START: 'typing:start',
  TYPING_STOP: 'typing:stop',

  // Read receipts & reactions
  MESSAGE_READ: 'message:read',
  MESSAGE_READ_ACK: 'message:readAck',
  MESSAGE_REACT: 'message:react',
  MESSAGE_REACTION: 'message:reaction',
};
