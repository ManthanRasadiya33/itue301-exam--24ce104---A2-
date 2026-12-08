/**
 * 404 handler for unknown routes.
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Global error handler registered last.
 * Maps Mongoose ValidationError, Duplicate Key (11000), and CastError to clean JSON.
 * Never exposes stack traces.
 */
const errorHandler = (err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: errors.join(', '),
      errors,
    });
  }

  if (err.code === 11000) {
    const duplicateField = err.keyPattern ? Object.keys(err.keyPattern)[0] : 'field';
    const message =
      duplicateField === 'email'
        ? 'Email is already registered.'
        : `Duplicate value for ${duplicateField}.`;
    return res.status(409).json({
      success: false,
      message,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid MongoDB ObjectId for ${err.path || 'resource'}.`,
    });
  }

  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  console.error('Unhandled server error:', err.message);
  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
};

module.exports = { notFoundHandler, errorHandler };
