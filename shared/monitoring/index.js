const { Registry, Counter, Histogram, Gauge, collectDefaultMetrics } = require('prom-client');

class MetricsCollector {
  constructor(serviceName) {
    this.register = new Registry();
    this.register.setDefaultLabels({ service: serviceName });

    collectDefaultMetrics({ register: this.register });

    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.001, 0.005, 0.015, 0.05, 0.1, 0.5, 1, 5],
      registers: [this.register],
    });

    this.httpRequestTotal = new Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status_code'],
      registers: [this.register],
    });

    this.httpRequestErrors = new Counter({
      name: 'http_request_errors_total',
      help: 'Total number of HTTP request errors',
      labelNames: ['method', 'route', 'error_type'],
      registers: [this.register],
    });

    this.activeConnections = new Gauge({
      name: 'active_connections',
      help: 'Number of active connections',
      registers: [this.register],
    });
  }

  recordRequest(method, route, statusCode, duration) {
    this.httpRequestDuration.observe({ method, route, status_code: statusCode }, duration);
    this.httpRequestTotal.inc({ method, route, status_code: statusCode });
  }

  recordError(method, route, errorType) {
    this.httpRequestErrors.inc({ method, route, error_type: errorType });
  }

  incrementActiveConnections() {
    this.activeConnections.inc();
  }

  decrementActiveConnections() {
    this.activeConnections.dec();
  }

  async getMetrics() {
    return this.register.metrics();
  }
}

const createMetricsCollector = (serviceName) => {
  return new MetricsCollector(serviceName);
};

const metricsMiddleware = (metrics) => {
  return (req, res, next) => {
    const start = Date.now();
    metrics.incrementActiveConnections();

    res.on('finish', () => {
      const duration = (Date.now() - start) / 1000;
      metrics.recordRequest(req.method, req.route?.path || req.path, res.statusCode, duration);
      metrics.decrementActiveConnections();
    });

    next();
  };
};

module.exports = { MetricsCollector, createMetricsCollector, metricsMiddleware };
