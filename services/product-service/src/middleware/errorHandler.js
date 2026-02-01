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

module.exports = { errorHandler };
