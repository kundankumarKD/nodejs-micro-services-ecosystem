const { formatErrorResponse } = require('@microservices/error-handler');

const errorHandler = (logger) => {
  return (err, req, res, next) => {
    logger.error('Error occurred', err, {
      path: req.path,
      method: req.method,
      ip: req.ip,
    });

    const isDevelopment = process.env.NODE_ENV === 'development';
    const errorResponse = formatErrorResponse(err, isDevelopment);

    res.status(errorResponse.error.statusCode).json(errorResponse);
  };
};

const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: 'Route not found',
      code: 'NOT_FOUND',
      statusCode: 404,
    },
  });
};

module.exports = { errorHandler, notFoundHandler };
