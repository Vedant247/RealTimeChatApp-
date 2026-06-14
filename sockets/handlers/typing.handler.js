const { getUserRoom } = require('../../utils/rooms');
const EVENTS = require('../events');

function registerTypingHandlers(io, socket) {
  socket.on(EVENTS.TYPING_START, ({ receiverId }) => {
    if (!receiverId || receiverId === socket.user.id) return;

    socket.to(getUserRoom(receiverId)).emit(EVENTS.TYPING_START, {
      userId: socket.user.id,
      name: socket.user.name,
    });
  });

  socket.on(EVENTS.TYPING_STOP, ({ receiverId }) => {
    if (!receiverId || receiverId === socket.user.id) return;

    socket.to(getUserRoom(receiverId)).emit(EVENTS.TYPING_STOP, {
      userId: socket.user.id,
    });
  });
}

module.exports = registerTypingHandlers;
