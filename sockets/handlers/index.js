const registerConnectionHandlers = require('./connection.handler');

function registerSocketHandlers(io) {
  registerConnectionHandlers(io);
}

module.exports = registerSocketHandlers;
