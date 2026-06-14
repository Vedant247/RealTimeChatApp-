const http = require('http');
const config = require('./config');
const { connectDB, disconnectDB } = require('./config/db');
const app = require('./app');
const { createSocketServer, closeSockets } = require('./sockets');

let server;
let isShuttingDown = false;

async function bootstrap() {
  await connectDB();

  server = http.createServer(app);
  createSocketServer(server);

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Port ${config.PORT} is already in use. Stop the other process (e.g. \`lsof -i :${config.PORT}\`) or set PORT in .env.`
      );
    } else {
      console.error('HTTP server error:', err.message);
    }
    process.exit(1);
  });

  server.listen(config.PORT, () => {
    console.log(`Server listening on port ${config.PORT} (${config.NODE_ENV})`);
  });
}

bootstrap().catch((err) => {
  console.error('Server failed to start:', err.message);
  process.exit(1);
});

async function shutdown(signal) {
  if (isShuttingDown) {
    console.log('Force exiting...');
    process.exit(1);
    return;
  }

  isShuttingDown = true;
  console.log(`${signal} received, shutting down...`);

  const forceTimer = setTimeout(() => {
    console.error('Shutdown timed out, forcing exit.');
    process.exit(1);
  }, 5000);

  forceTimer.unref();

  try {
    await closeSockets();

    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    }

    await disconnectDB();
    clearTimeout(forceTimer);
    process.exit(0);
  } catch (err) {
    console.error('Shutdown error:', err.message);
    clearTimeout(forceTimer);
    process.exit(1);
  }
}

process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));
