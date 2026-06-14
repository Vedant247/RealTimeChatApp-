const { Server } = require('socket.io');
const config = require('../config');
const socketAuth = require('./middleware/socketAuth');
const registerSocketHandlers = require('./handlers');
const EVENTS = require('./events');

/** @type {import('socket.io').Server | null} */
let io = null;

function createSocketServer(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: config.CORS_ORIGIN === '*' ? true : config.CORS_ORIGIN,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.use(socketAuth);

  io.engine.on('connection_error', (err) => {
    if (config.NODE_ENV !== 'production') {
      console.warn('Socket connection error:', err.message);
    }
  });

  registerSocketHandlers(io);

  return io;
}

function getIO() {
  if (!io) {
    throw new Error('Socket.IO has not been initialized');
  }
  return io;
}

async function closeSockets() {
  if (!io) return;

  await new Promise((resolve) => {
    io.close(() => resolve());
  });

  io = null;
}

module.exports = {
  EVENTS,
  createSocketServer,
  getIO,
  closeSockets,
};
