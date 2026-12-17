/**
 * Middleware for handling requests that do not match any defined route.
 */
const notFound = (req, res, next) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Global Express error-handling middleware.
 * Formats Mongoose validation errors, invalid ObjectId cast errors,
 * and unexpected server errors into consistent JSON responses.
 */
const errorHandler = (err, req, res, next) => {
  // Handle Mongoose schema validation errors (e.g., missing required fields, accuracy > 1)
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      message: errors.join(', '),
      errors,
    });
  }

  // Handle invalid MongoDB ObjectId values in route params (e.g., /api/experiments/bad-id)
  if (err.name === 'CastError') {
    return res.status(400).json({
      message: `Invalid ${err.path}: ${err.value}`,
    });
  }

  // Handle malformed JSON payloads sent by a client
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      message: 'Invalid JSON payload in request body',
    });
  }

  // Fallback for unexpected server errors
  const statusCode = err.statusCode || (res.statusCode !== 200 ? res.statusCode : 500);
  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
  });
};

module.exports = { notFound, errorHandler };
