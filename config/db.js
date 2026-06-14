const mongoose = require('mongoose');
const config = require('./index');

const DEFAULT_OPTIONS = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 10_000,
};

/**
 * Connects to MongoDB once per process. Safe to call from server bootstrap only.
 * @returns {Promise<typeof mongoose>}
 */
async function connectDB() {
  if (!config.MONGO_URI) {
    throw new Error(
      'MONGO_URI is not set. Copy .env.example to .env, set MONGO_URI, or export it in your shell.'
    );
  }

  try {
    mongoose.set('strictQuery', true);

    await mongoose.connect(config.MONGO_URI, DEFAULT_OPTIONS);

    if (config.NODE_ENV !== 'production') {
      mongoose.connection.on('disconnected', () => {
        console.warn('MongoDB disconnected');
      });
    }

    return mongoose;
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    throw err;
  }
}

/**
 * Closes the Mongoose connection gracefully (use on process shutdown).
 * @returns {Promise<void>}
 */
async function disconnectDB() {
  if (mongoose.connection.readyState === 0) {
    return;
  }

  try {
    await mongoose.connection.close();
  } catch (err) {
    console.error('MongoDB disconnect failed:', err.message);
    throw err;
  }
}

module.exports = {
  connectDB,
  disconnectDB,
};
