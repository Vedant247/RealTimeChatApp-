const messageService = require('../../services/message.service');
const formatMessage = require('../../utils/formatMessage');
const { getUserRoom } = require('../../utils/rooms');
const EVENTS = require('../events');

function registerMessageHandlers(io, socket) {
  socket.on(EVENTS.MESSAGE_SEND, async (payload, callback) => {
    try {
      const { receiverId, content, type, imageUrl } = payload || {};

      if (!receiverId) {
        throw Object.assign(new Error('Receiver ID is required'), { statusCode: 400 });
      }

      const message = await messageService.sendMessage(socket.user.id, receiverId, {
        content,
        type,
        imageUrl,
      });
      const formatted = formatMessage(message);

      io.to(getUserRoom(receiverId)).emit(EVENTS.MESSAGE_NEW, { message: formatted });
      io.to(getUserRoom(socket.user.id)).emit(EVENTS.MESSAGE_NEW, { message: formatted });

      if (typeof callback === 'function') {
        callback({ success: true, message: formatted });
      }
    } catch (err) {
      const errorPayload = {
        success: false,
        message: err.message || 'Failed to send message',
      };

      if (typeof callback === 'function') {
        callback(errorPayload);
      } else {
        socket.emit(EVENTS.MESSAGE_ERROR, errorPayload);
      }
    }
  });

  socket.on(EVENTS.MESSAGES_GET_HISTORY, async (payload, callback) => {
    try {
      const { otherUserId, limit, before } = payload || {};

      if (!otherUserId) {
        throw Object.assign(new Error('otherUserId is required'), { statusCode: 400 });
      }

      const result = await messageService.getConversation(socket.user.id, otherUserId, {
        limit,
        before,
      });

      const response = {
        success: true,
        messages: result.messages.map(formatMessage),
        hasMore: result.hasMore,
        nextCursor: result.nextCursor,
      };

      if (typeof callback === 'function') {
        callback(response);
      } else {
        socket.emit(EVENTS.MESSAGES_HISTORY, response);
      }
    } catch (err) {
      const errorPayload = {
        success: false,
        message: err.message || 'Failed to load messages',
      };

      if (typeof callback === 'function') {
        callback(errorPayload);
      } else {
        socket.emit(EVENTS.MESSAGE_ERROR, errorPayload);
      }
    }
  });

  socket.on(EVENTS.MESSAGE_READ, async ({ otherUserId }, callback) => {
    try {
      if (!otherUserId) {
        throw Object.assign(new Error('otherUserId is required'), { statusCode: 400 });
      }

      const readMessages = await messageService.markConversationAsRead(
        socket.user.id,
        otherUserId
      );

      if (readMessages.length > 0) {
        io.to(getUserRoom(otherUserId)).emit(EVENTS.MESSAGE_READ_ACK, {
          readBy: socket.user.id,
          messages: readMessages,
        });
      }

      if (typeof callback === 'function') {
        callback({ success: true, messages: readMessages });
      }
    } catch (err) {
      if (typeof callback === 'function') {
        callback({ success: false, message: err.message });
      }
    }
  });

  socket.on(EVENTS.MESSAGE_REACT, async ({ messageId, emoji }, callback) => {
    try {
      const message = await messageService.toggleReaction(messageId, socket.user.id, emoji);
      const formatted = formatMessage(message);
      const participants = [message.sender._id.toString(), message.receiver._id.toString()];

      participants.forEach((userId) => {
        io.to(getUserRoom(userId)).emit(EVENTS.MESSAGE_REACTION, { message: formatted });
      });

      if (typeof callback === 'function') {
        callback({ success: true, message: formatted });
      }
    } catch (err) {
      if (typeof callback === 'function') {
        callback({ success: false, message: err.message });
      }
    }
  });
}

module.exports = registerMessageHandlers;
