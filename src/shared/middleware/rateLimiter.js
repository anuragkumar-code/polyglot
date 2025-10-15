const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const redis = require('../../infrastructure/cache/redis');
const config = require('../config/app');

const createRateLimiter = (options = {}) => {
  return rateLimit({
    store: new RedisStore({
      client: redis,
      prefix: 'rl:',
    }),
    windowMs: options.windowMs || config.rateLimit.windowMs,
    max: options.max || config.rateLimit.max,
    message: options.message || 'Too many requests, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        error: 'Too many requests',
        retryAfter: res.getHeader('Retry-After')
      });
    }
  });
};

const apiKeyRateLimiter = async (req, res, next) => {
  if (req.apiKey && req.apiKey.rateLimit) {
    const limiter = createRateLimiter({
      max: req.apiKey.rateLimit,
      keyGenerator: () => req.apiKey.id.toString()
    });
    return limiter(req, res, next);
  }
  next();
};

module.exports = {
  createRateLimiter,
  apiKeyRateLimiter
};