export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error, req, res, next) {
  const status = error.statusCode || (error.name === 'ValidationError' || error.name === 'CastError' ? 400 : error.code === 'LIMIT_FILE_SIZE' ? 413 : error.name === 'MulterError' ? 400 : error.code === 11000 ? 409 : res.statusCode >= 400 ? res.statusCode : 500);
  const message = error.code === 11000
    ? 'This record already exists'
    : status >= 500
      ? 'Internal server error'
      : error.name === 'ValidationError'
        ? 'Invalid input'
        : error.name === 'CastError'
          ? 'Invalid identifier'
          : error.message || 'Request failed';
  if (status >= 500) {
    console.error('API request failed', {
      status,
      method: req.method,
      path: req.path,
      error: error.name || 'Error',
      code: error.code
    });
  }
  res.status(status).json({ success: false, message });
}
