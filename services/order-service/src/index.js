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
const { rabbitmqClient } = require('./messaging/rabbitmq');
const { errorHandler } = require('./middleware/errorHandler');
const orderRoutes = require('./routes/orderRoutes');

const logger = createLogger({ serviceName: 'order-service' });
const metrics = createMetricsCollector('order-service');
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

app.use('/api/orders', orderRoutes);

app.use(errorHandler(logger));

const startMessageConsumer = async () => {
  await rabbitmqClient.consumeMessages(async (message) => {
    logger.info('Processing order message', { message });
  });
};

const startServer = async () => {
  try {
    await connectDatabase();
    await rabbitmqClient.connect();
    await startMessageConsumer();

    await serviceRegistry.registerService({
      name: 'order-service',
      host: process.env.SERVICE_HOST || 'localhost',
      port: config.port,
      healthCheckPath: '/health',
      tags: ['order', 'transactions'],
    });

    serviceRegistry.setupGracefulShutdown();

    process.on('SIGTERM', async () => {
      await closeDatabase();
      await rabbitmqClient.close();
      process.exit(0);
    });

    app.listen(config.port, () => {
      logger.info(`Order Service running on port ${config.port}`);
      logger.info(`Environment: ${config.nodeEnv}`);
    });
  } catch (error) {
    logger.error('Failed to start Order Service', error);
    process.exit(1);
  }
};

startServer();
