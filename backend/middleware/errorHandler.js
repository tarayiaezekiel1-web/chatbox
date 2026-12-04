import { env } from '../config/env.js';
import AppError from '../utils/AppError.js';

export function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND'));
}

// Every error ends up here and is returned in one consistent shape:
// { "error": { "message": "...", "code": "..." } }
export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  let status = err.statusCode || 500;
  let code = err.code || 'SERVER_ERROR';
  let message = err.message || 'Something went wrong.';

  if (err.type === 'entity.parse.failed') {
    status = 400; code = 'INVALID_JSON'; message = 'Request body is not valid JSON.';
  } else if (err.name === 'CastError') {
    status = 400; code = 'INVALID_ID'; message = 'Invalid ID format.';
  } else if (err.name === 'ValidationError') {
    status = 400; code = 'VALIDATION_ERROR';
  } else if (!(err instanceof AppError) && status === 500) {
    console.error(err);
    if (env.nodeEnv === 'production') message = 'Internal server error.';
  }

  res.status(status).json({ error: { message, code } });
}
