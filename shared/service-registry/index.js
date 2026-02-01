const Consul = require('consul');
const axios = require('axios');

class ServiceRegistry {
  constructor(consulConfig) {
    this.consul = new Consul({
      host: consulConfig.host,
      port: consulConfig.port,
      promisify: true,
    });
    this.serviceId = null;
    this.healthCheckInterval = null;
  }

  async registerService(config) {
    this.serviceId = `${config.name}-${config.host}-${config.port}`;

    const registration = {
      id: this.serviceId,
      name: config.name,
      address: config.host,
      port: config.port,
      tags: config.tags || [],
      check: {
        http: `http://${config.host}:${config.port}${config.healthCheckPath || '/health'}`,
        interval: config.healthCheckInterval || '10s',
        timeout: '5s',
        deregistercriticalserviceafter: '1m',
      },
    };

    try {
      await this.consul.agent.service.register(registration);
      console.log(`Service ${config.name} registered with Consul`);
    } catch (error) {
      console.error('Failed to register service with Consul:', error);
      throw error;
    }
  }

  async deregisterService() {
    if (!this.serviceId) {
      return;
    }

    try {
      await this.consul.agent.service.deregister(this.serviceId);
      console.log(`Service ${this.serviceId} deregistered from Consul`);
    } catch (error) {
      console.error('Failed to deregister service:', error);
    }
  }

  async discoverService(serviceName) {
    try {
      const services = await this.consul.health.service({
        service: serviceName,
        passing: true,
      });

      if (services && services.length > 0) {
        const service = services[Math.floor(Math.random() * services.length)];
        return `http://${service.Service.Address}:${service.Service.Port}`;
      }

      return null;
    } catch (error) {
      console.error(`Failed to discover service ${serviceName}:`, error);
      return null;
    }
  }

  async getAllServices() {
    try {
      return await this.consul.catalog.service.list();
    } catch (error) {
      console.error('Failed to get services:', error);
      return {};
    }
  }

  async makeServiceRequest(serviceName, path, options = {}) {
    const serviceUrl = await this.discoverService(serviceName);
    
    if (!serviceUrl) {
      throw new Error(`Service ${serviceName} not available`);
    }

    try {
      const response = await axios({
        ...options,
        url: `${serviceUrl}${path}`,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  setupGracefulShutdown() {
    const shutdown = async () => {
      console.log('Shutting down gracefully...');
      await this.deregisterService();
      process.exit(0);
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  }
}

const createServiceRegistry = (consulConfig) => {
  return new ServiceRegistry(consulConfig);
};

module.exports = { ServiceRegistry, createServiceRegistry };
