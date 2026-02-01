const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const { v4: uuidv4 } = require('uuid');

class Logger {
  constructor(config) {
    this.serviceName = config.serviceName;
    const transports = [];

    if (config.enableConsole !== false) {
      transports.push(
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.timestamp(),
            winston.format.printf(({ timestamp, level, message, ...meta }) => {
              const metaStr = Object.keys(meta).length ? JSON.stringify(meta) : '';
              return `${timestamp} [${config.serviceName}] ${level}: ${message} ${metaStr}`;
            })
          ),
        })
      );
    }

    if (config.enableFile !== false) {
      transports.push(
        new DailyRotateFile({
          filename: `logs/${config.serviceName}-%DATE%.log`,
          datePattern: 'YYYY-MM-DD',
          maxSize: '20m',
          maxFiles: '14d',
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json()
          ),
        })
      );
    }

    this.logger = winston.createLogger({
      level: config.level || 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      defaultMeta: { service: config.serviceName },
      transports,
    });
  }

  log(level, message, meta = {}) {
    const correlationId = meta.correlationId || uuidv4();
    this.logger.log(level, message, { ...meta, correlationId });
  }

  info(message, meta) {
    this.log('info', message, meta);
  }

  error(message, error, meta) {
    this.log('error', message, {
      ...meta,
      error: error?.message,
      stack: error?.stack,
    });
  }

  warn(message, meta) {
    this.log('warn', message, meta);
  }

  debug(message, meta) {
    this.log('debug', message, meta);
  }

  http(message, meta) {
    this.log('http', message, meta);
  }
}

const createLogger = (config) => {
  return new Logger(config);
};

module.exports = { Logger, createLogger };
