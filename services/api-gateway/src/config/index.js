require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },
  consul: {
    host: process.env.CONSUL_HOST || 'localhost',
    port: parseInt(process.env.CONSUL_PORT || '8500', 10),
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },
  services: {
    user: process.env.USER_SERVICE_NAME || 'user-service',
    product: process.env.PRODUCT_SERVICE_NAME || 'product-service',
    order: process.env.ORDER_SERVICE_NAME || 'order-service',
  },
};

// Validate configuration
const validateConfig = () => {
  if (config.nodeEnv === 'production') {
    const warnings = [];
    
    if (!process.env.JWT_SECRET || config.jwt.secret === 'your-secret-key') {
      throw new Error('JWT_SECRET must be set in production');
    }
    
    if (config.jwt.secret.length < 32) {
      warnings.push('JWT_SECRET should be at least 32 characters long');
    }

    if (warnings.length > 0) {
      console.warn('\n⚠️  SECURITY WARNINGS:');
      warnings.forEach(w => console.warn(`   - ${w}`));
      console.warn('');
    }
  }
};

validateConfig();

module.exports = { config };
