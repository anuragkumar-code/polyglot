const app = require('./app');
const { sequelize } = require('./shared/models');
const logger = require('./shared/utils/logger');
const config = require('./shared/config/app');

const PORT = config.port;

async function startServer() {
  try {
    // Test database connection
    await sequelize.authenticate();
    logger.info('Database connected successfully');

    // Sync models (dev only - use migrations in production)
    if (config.env === 'development') {
      await sequelize.sync({ alter: false });
      logger.info('Database synced');
    }

    // Start server
    app.listen(PORT, () => {
      logger.info(`PolyglotDB API running on port ${PORT}`);
      logger.info(`Environment: ${config.env}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  await sequelize.close();
  process.exit(0);
});

startServer();