const Redis = require('ioredis');
const config = require('../../shared/config/redis');
const logger = require('../../shared/utils/logger');

const redis = new Redis(config);

redis.on('connect', () => {
  logger.info('Redis connected successfully');
});

redis.on('error', (err) => {
  logger.error('Redis connection error:', err);
});

module.exports = redis;