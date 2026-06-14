const config = require('../../config');
const EVENTS = require('../events');
const onlineUsers = require('../services/onlineUsers.service');
const registerPresenceHandlers = require('./presence.handler');
const registerMessageHandlers = require('./message.handler');
const registerTypingHandlers = require('./typing.handler');
const { getUserRoom } = require('../../utils/rooms');

function registerConnectionHandlers(io) {
  io.on('connection', (socket) => {
    const { user } = socket;
    const userRoom = getUserRoom(user.id);

    socket.join(userRoom);

    const { payload, isFirstConnection } = onlineUsers.add(user, socket.id);

    if (config.NODE_ENV !== 'production') {
      console.log(`Socket connected: ${user.name} (${socket.id})`);
    }

    socket.emit(EVENTS.CONNECTION_ACK, {
      socketId: socket.id,
      user: {
        userId: user.id,
        name: user.name,
        email: user.email,
        profilePic: user.profilePic,
      },
    });

    socket.emit(EVENTS.USERS_ONLINE, {
      count: onlineUsers.getOnlineCount(),
      users: onlineUsers.getOnlineUsers(),
    });

    if (isFirstConnection) {
      socket.broadcast.emit(EVENTS.USER_ONLINE, { user: payload });
    }

    registerPresenceHandlers(io, socket);
    registerMessageHandlers(io, socket);
    registerTypingHandlers(io, socket);

    socket.on('disconnect', (reason) => {
      const result = onlineUsers.remove(socket.id);

      if (config.NODE_ENV !== 'production') {
        console.log(`Socket disconnected: ${user.name} (${socket.id}) — ${reason}`);
      }

      if (result.removed && result.isLastConnection) {
        io.emit(EVENTS.USER_OFFLINE, {
          userId: result.userId,
          user: {
            userId: result.record.userId,
            name: result.record.name,
            email: result.record.email,
            profilePic: result.record.profilePic,
          },
        });
      }
    });
  });
}

module.exports = registerConnectionHandlers;
