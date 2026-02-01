const redis = require('redis');
const { config } = require('../config');

class RedisCache {
  constructor() {
    this.client = null;
  }

  async connect() {
    try {
      this.client = redis.createClient({
        socket: {
          host: config.redis.host,
          port: config.redis.port,
        },
      });

      this.client.on('error', (err) => {
        console.error('Redis Client Error:', err);
      });

      this.client.on('connect', () => {
        console.log('Redis connected successfully');
      });

      await this.client.connect();
    } catch (error) {
      console.error('Failed to connect to Redis:', error);
      throw error;
    }
  }

  async get(key) {
    try {
      if (!this.client) {
        throw new Error('Redis client not initialized');
      }
      const value = await this.client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Redis GET error:', error);
      return null;
    }
  }

  async set(key, value, ttl = 3600) {
    try {
      if (!this.client) {
        throw new Error('Redis client not initialized');
      }
      await this.client.setEx(key, ttl, JSON.stringify(value));
    } catch (error) {
      console.error('Redis SET error:', error);
    }
  }

  async del(key) {
    try {
      if (!this.client) {
        throw new Error('Redis client not initialized');
      }
      await this.client.del(key);
    } catch (error) {
      console.error('Redis DEL error:', error);
    }
  }

  async delPattern(pattern) {
    try {
      if (!this.client) {
        throw new Error('Redis client not initialized');
      }
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(keys);
      }
    } catch (error) {
      console.error('Redis DEL PATTERN error:', error);
    }
  }

  async close() {
    try {
      if (this.client) {
        await this.client.quit();
        console.log('Redis connection closed');
      }
    } catch (error) {
      console.error('Error closing Redis connection:', error);
    }
  }
}

const redisCache = new RedisCache();

module.exports = { redisCache };
