const EVENTS = require('../events');
const onlineUsers = require('../services/onlineUsers.service');

function registerPresenceHandlers(io, socket) {
  socket.on(EVENTS.USERS_GET_ONLINE, () => {
    socket.emit(EVENTS.USERS_ONLINE, {
      count: onlineUsers.getOnlineCount(),
      users: onlineUsers.getOnlineUsers(),
    });
  });
}

module.exports = registerPresenceHandlers;
