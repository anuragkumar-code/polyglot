#!/usr/bin/env node

/**
 * Health check script for monitoring
 */

const axios = require('axios');
const redis = require('../src/infrastructure/cache/redis');
const { sequelize } = require('../src/shared/models');

async function healthCheck() {
  const checks = {
    api: false,
    database: false,
    redis: false
  };

  try {
    // Check API
    const apiResponse = await axios.get('http://localhost:3000/health', {
      timeout: 5000
    });
    checks.api = apiResponse.status === 200;
  } catch (error) {
    console.error('API health check failed:', error.message);
  }

  try {
    // Check Database
    await sequelize.authenticate();
    checks.database = true;
  } catch (error) {
    console.error('Database health check failed:', error.message);
  }

  try {
    // Check Redis
    await redis.ping();
    checks.redis = true;
  } catch (error) {
    console.error('Redis health check failed:', error.message);
  }

  const allHealthy = Object.values(checks).every(check => check === true);

  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    status: allHealthy ? 'healthy' : 'unhealthy',
    checks
  }, null, 2));

  process.exit(allHealthy ? 0 : 1);
}

healthCheck();