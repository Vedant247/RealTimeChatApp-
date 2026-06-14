require('dotenv').config();

const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT = Number(process.env.PORT) || 3000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

module.exports = {
  NODE_ENV,
  PORT,
  CORS_ORIGIN,
  MONGO_URI,
  JWT_SECRET,
  JWT_EXPIRES_IN,
};
