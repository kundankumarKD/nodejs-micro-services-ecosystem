require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT || '3003', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'order_service_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    dialect: 'postgres',
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  },
  rabbitmq: {
    url: process.env.RABBITMQ_URL || 'amqp://localhost:5672',
    exchange: process.env.RABBITMQ_EXCHANGE || 'orders',
    queue: process.env.RABBITMQ_QUEUE || 'order_processing',
  },
  consul: {
    host: process.env.CONSUL_HOST || 'localhost',
    port: parseInt(process.env.CONSUL_PORT || '8500', 10),
  },
};

// Validate configuration
const validateConfig = () => {
  const requiredVars = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'RABBITMQ_URL'];
  const missing = requiredVars.filter(varName => !process.env[varName]);
  
  if (missing.length > 0 && config.nodeEnv === 'production') {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  // Security warnings for production
  if (config.nodeEnv === 'production') {
    const warnings = [];
    
    if (config.database.password === 'postgres' || config.database.password === 'password') {
      warnings.push('DB_PASSWORD is using a default/insecure value');
    }
    
    if (config.rabbitmq.url.includes('guest:guest') || config.rabbitmq.url.includes('admin:admin')) {
      warnings.push('RABBITMQ_URL contains default credentials');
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
