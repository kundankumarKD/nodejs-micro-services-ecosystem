const { Sequelize } = require('sequelize');
const { config } = require('../config');

const sequelize = new Sequelize({
  host: config.database.host,
  port: config.database.port,
  database: config.database.name,
  username: config.database.user,
  password: config.database.password,
  dialect: config.database.dialect,
  pool: config.database.pool,
  logging: config.nodeEnv === 'development' ? console.log : false,
  define: {
    timestamps: true,
    underscored: true,
  },
});

const connectDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully');
    
    if (config.nodeEnv === 'development') {
      await sequelize.sync({ alter: true });
      console.log('Database synchronized');
    }
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    throw error;
  }
};

const closeDatabase = async () => {
  try {
    await sequelize.close();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error closing database connection:', error);
  }
};

module.exports = { sequelize, connectDatabase, closeDatabase };
