const config = require('../config');
const AppError = require('./AppError');

function normalizeError(err) {
  if (err instanceof AppError) {
    return err;
  }

  if (err.code === 11000) {
    return new AppError('Email already in use', 409);
  }

  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
    return new AppError(message, 400);
  }

  return err;
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const normalized = normalizeError(err);
  const statusCode = normalized instanceof AppError ? normalized.statusCode : 500;
  const isOperational = normalized instanceof AppError && normalized.isOperational;

  const payload = {
    success: false,
    message: normalized.message || 'Internal Server Error',
    ...(config.NODE_ENV !== 'production' && !isOperational && { stack: normalized.stack }),
  };

  if (config.NODE_ENV === 'production' && statusCode === 500 && !isOperational) {
    payload.message = 'Internal Server Error';
    delete payload.stack;
  }

  res.status(statusCode).json(payload);
}

module.exports = errorHandler;
