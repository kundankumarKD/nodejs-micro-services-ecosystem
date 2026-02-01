const { Router } = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { config } = require('../config');

const createProxyRouter = (serviceRegistry) => {
  const router = Router();

  const createDynamicProxy = (serviceName, pathRewrite = {}) => {
    return createProxyMiddleware({
      target: 'http://placeholder',
      router: async (req) => {
        try {
          const serviceUrl = await serviceRegistry.discoverService(serviceName);
          if (!serviceUrl) {
            throw new Error('Service not available');
          }
          console.log(`Routing ${req.method} ${req.path} to ${serviceUrl}`);
          return serviceUrl;
        } catch (error) {
          console.error(`Error discovering service ${serviceName}:`, error);
          throw error;
        }
      },
      pathRewrite,
      changeOrigin: true,
      ws: false,
      logLevel: 'debug',
      onProxyReq: (proxyReq, req, res) => {
        // Fix for body-parser consuming the request body
        if (req.body && Object.keys(req.body).length > 0) {
          const bodyData = JSON.stringify(req.body);
          proxyReq.setHeader('Content-Type', 'application/json');
          proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
          proxyReq.write(bodyData);
        }
      },
      onProxyRes: (proxyRes, req, res) => {
        console.log(`Response from ${req.path}: ${proxyRes.statusCode}`);
      },
      onError: (err, req, res) => {
        console.error('Proxy error:', err.message, err.code);
        if (!res.headersSent) {
          res.status(503).json({
            success: false,
            error: {
              message: 'Service temporarily unavailable',
              code: 'SERVICE_UNAVAILABLE',
              statusCode: 503,
            },
          });
        }
      },
    });
  };

  // Auth routes (proxied to user-service)
  router.use('/auth', createDynamicProxy(config.services.user, { '^/api/auth': '/api/auth' }));
  
  // User routes
  router.use('/users', createDynamicProxy(config.services.user, { '^/api/users': '/api/users' }));
  
  // Product routes
  router.use('/products', createDynamicProxy(config.services.product, { '^/api/products': '/api/products' }));
  
  // Order routes
  router.use('/orders', createDynamicProxy(config.services.order, { '^/api/orders': '/api/orders' }));

  return router;
};

module.exports = { createProxyRouter };
