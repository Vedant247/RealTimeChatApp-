export const SOCKET_EVENTS = {
  CONNECTION_ACK: 'connection:ack',
  USERS_GET_ONLINE: 'users:getOnline',
  USERS_ONLINE: 'users:online',
  USER_ONLINE: 'user:online',
  USER_OFFLINE: 'user:offline',
  MESSAGE_SEND: 'message:send',
  MESSAGE_NEW: 'message:new',
  MESSAGE_ERROR: 'message:error',
  MESSAGES_GET_HISTORY: 'messages:getHistory',
  MESSAGES_HISTORY: 'messages:history',
  TYPING_START: 'typing:start',
  TYPING_STOP: 'typing:stop',
  MESSAGE_READ: 'message:read',
  MESSAGE_READ_ACK: 'message:readAck',
  MESSAGE_REACT: 'message:react',
  MESSAGE_REACTION: 'message:reaction',
};

export const QUICK_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🔥', '👏', '🎉'];

export const PICKER_EMOJIS = [
  '😀', '😂', '🥰', '😎', '🤔', '👍', '❤️', '🔥', '🎉', '👏',
  '😢', '😡', '🙏', '💯', '✨', '🚀', '👋', '🤝', '💪', '🎯',
];
