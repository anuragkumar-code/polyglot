const redis = require('./redis');
const config = require('../../shared/config/app');
const logger = require('../../shared/utils/logger');

class CacheManager {
  constructor() {
    this.prefix = config.cache.prefix;
    this.ttl = config.cache.ttl;
  }

  getKey(locale, slug) {
    return `${this.prefix}${locale}:${slug}`;
  }

  async get(locale, slug) {
    try {
      const key = this.getKey(locale, slug);
      const cached = await redis.get(key);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      logger.error('Cache get error:', error);
      return null;
    }
  }

  async set(locale, slug, value, ttl = this.ttl) {
    try {
      const key = this.getKey(locale, slug);
      await redis.setex(key, ttl, JSON.stringify(value));
    } catch (error) {
      logger.error('Cache set error:', error);
    }
  }

  async getMulti(locale, slugs) {
    try {
      const keys = slugs.map(slug => this.getKey(locale, slug));
      const values = await redis.mget(keys);
      
      const result = {};
      slugs.forEach((slug, index) => {
        if (values[index]) {
          result[slug] = JSON.parse(values[index]);
        }
      });
      return result;
    } catch (error) {
      logger.error('Cache getMulti error:', error);
      return {};
    }
  }

  async setMulti(locale, translations, ttl = this.ttl) {
    try {
      const pipeline = redis.pipeline();
      Object.entries(translations).forEach(([slug, value]) => {
        const key = this.getKey(locale, slug);
        pipeline.setex(key, ttl, JSON.stringify(value));
      });
      await pipeline.exec();
    } catch (error) {
      logger.error('Cache setMulti error:', error);
    }
  }

  async invalidate(locale, slug) {
    try {
      const key = this.getKey(locale, slug);
      await redis.del(key);
    } catch (error) {
      logger.error('Cache invalidate error:', error);
    }
  }

  async invalidatePattern(pattern) {
    try {
      const keys = await redis.keys(`${this.prefix}${pattern}`);
      if (keys.length > 0) {
        await redis.del(...keys);
      }
    } catch (error) {
      logger.error('Cache invalidatePattern error:', error);
    }
  }

  async flush() {
    try {
      const keys = await redis.keys(`${this.prefix}*`);
      if (keys.length > 0) {
        await redis.del(...keys);
      }
    } catch (error) {
      logger.error('Cache flush error:', error);
    }
  }
}

module.exports = new CacheManager();