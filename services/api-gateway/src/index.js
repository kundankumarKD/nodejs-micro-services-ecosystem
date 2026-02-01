const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const { config } = require('./config');
const { createLogger } = require('@microservices/logger');
const { createServiceRegistry } = require('@microservices/service-registry');
const { createMetricsCollector, metricsMiddleware } = require('@microservices/monitoring');
const { createRateLimiter } = require('./middleware/rateLimiter');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { createProxyRouter } = require('./routes/proxy');

const logger = createLogger({ serviceName: 'api-gateway' });
const metrics = createMetricsCollector('api-gateway');
const serviceRegistry = createServiceRegistry(config.consul);

const app = express();

app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined'));
app.use(metricsMiddleware(metrics));
app.use(createRateLimiter());

app.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
  });
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', metrics.register.contentType);
  res.end(await metrics.getMetrics());
});

app.use('/api', createProxyRouter(serviceRegistry));

app.use(notFoundHandler);
app.use(errorHandler(logger));

const startServer = async () => {
  try {
    await serviceRegistry.registerService({
      name: 'api-gateway',
      host: process.env.SERVICE_HOST || 'localhost',
      port: config.port,
      healthCheckPath: '/health',
      tags: ['gateway', 'api'],
    });

    serviceRegistry.setupGracefulShutdown();

    process.on('SIGTERM', async () => {
      process.exit(0);
    });

    app.listen(config.port, () => {
      logger.info(`API Gateway running on port ${config.port}`);
      logger.info(`Environment: ${config.nodeEnv}`);
    });
  } catch (error) {
    logger.error('Failed to start API Gateway', error);
    process.exit(1);
  }
};

startServer();
