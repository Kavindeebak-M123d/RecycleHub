export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error, req, res, next) {
  const status = error.statusCode || (error.name === 'ValidationError' || error.name === 'CastError' ? 400 : error.code === 'LIMIT_FILE_SIZE' ? 413 : error.name === 'MulterError' ? 400 : error.code === 11000 ? 409 : res.statusCode >= 400 ? res.statusCode : 500);
  const message = error.code === 11000 ? 'This record already exists' : error.message || 'Internal server error';
  if (status >= 500) console.error(error);
  res.status(status).json({ success: false, message });
}
