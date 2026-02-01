const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const { config } = require('./config');
const { createLogger } = require('@microservices/logger');
const { createServiceRegistry } = require('@microservices/service-registry');
const { createMetricsCollector, metricsMiddleware } = require('@microservices/monitoring');
const { connectDatabase, closeDatabase } = require('./database');
const { redisCache } = require('./cache/redis');
const { errorHandler } = require('./middleware/errorHandler');
const productRoutes = require('./routes/productRoutes');

const logger = createLogger({ serviceName: 'product-service' });
const metrics = createMetricsCollector('product-service');
const serviceRegistry = createServiceRegistry(config.consul);

const app = express();

app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined'));
app.use(metricsMiddleware(metrics));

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

app.use('/api/products', productRoutes);

app.use(errorHandler(logger));

const startServer = async () => {
  try {
    await connectDatabase();
    await redisCache.connect();

    await serviceRegistry.registerService({
      name: 'product-service',
      host: process.env.SERVICE_HOST || 'localhost',
      port: config.port,
      healthCheckPath: '/health',
      tags: ['product', 'catalog'],
    });

    serviceRegistry.setupGracefulShutdown();

    process.on('SIGTERM', async () => {
      await closeDatabase();
      await redisCache.close();
      process.exit(0);
    });

    app.listen(config.port, () => {
      logger.info(`Product Service running on port ${config.port}`);
      logger.info(`Environment: ${config.nodeEnv}`);
    });
  } catch (error) {
    logger.error('Failed to start Product Service', error);
    process.exit(1);
  }
};

startServer();
