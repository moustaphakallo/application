const AppError = require('../utils/AppError');

function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || 'Internal server error';

  if (error.name === 'ValidationError') {
    statusCode = 400;
    const firstError = Object.values(error.errors)[0];
    message = firstError ? firstError.message : 'Invalid input';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid id';
  } else if (error.code === 11000) {
    statusCode = 409;
    const field = Object.keys(error.keyPattern || {})[0];
    message = field === 'username'
      ? 'Username already taken'
      : field === 'phone'
        ? 'Phone number already registered'
        : 'A record with this value already exists';
  } else if (!(error instanceof AppError) && statusCode === 500) {
    message = 'Internal server error';
  }

  if (res.headersSent) {
    return next(error);
  }
  return res.status(statusCode).json({ message });
}

module.exports = errorHandler;
