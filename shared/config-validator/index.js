const validateConfig = (requiredVars, config) => {
  const missing = [];
  const warnings = [];

  for (const varName of requiredVars) {
    if (!config[varName]) {
      missing.push(varName);
    }
  }

  // Check for insecure defaults in production
  if (config.NODE_ENV === 'production') {
    const insecureDefaults = [
      { key: 'JWT_SECRET', insecure: ['your-super-secret-jwt-key-change-in-production', 'secret', 'changeme'] },
      { key: 'DB_PASSWORD', insecure: ['postgres', 'password', 'admin', '123456'] },
      { key: 'RABBITMQ_PASSWORD', insecure: ['admin', 'guest', 'password'] },
      { key: 'REDIS_PASSWORD', insecure: ['redis', 'password', ''] },
    ];

    for (const { key, insecure } of insecureDefaults) {
      if (config[key] && insecure.includes(config[key])) {
        warnings.push(`${key} is using an insecure default value in production!`);
      }
    }

    // Check JWT secret length
    if (config.JWT_SECRET && config.JWT_SECRET.length < 32) {
      warnings.push('JWT_SECRET should be at least 32 characters long for production');
    }
  }

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  if (warnings.length > 0) {
    console.warn('\n⚠️  SECURITY WARNINGS:');
    warnings.forEach(warning => console.warn(`   - ${warning}`));
    console.warn('');
  }

  return true;
};

module.exports = { validateConfig };
