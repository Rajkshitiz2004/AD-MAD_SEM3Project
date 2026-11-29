require('dotenv').config();
const app    = require('./app');
const config = require('./config/env');
const prisma = require('./config/prisma');
const logger = require('./config/logger');
const { startReminderWorker, stopReminderWorker } = require('./workers/reminderWorker');

const server = app.listen(config.port, async () => {
  try {
    await prisma.$connect();
    logger.info(`✅ Database connected`);
    startReminderWorker();
    logger.info(`🚀 ToDo API running on http://localhost:${config.port} [${config.nodeEnv}]`);
  } catch (err) {
    logger.error('Failed to connect to database:', err);
    process.exit(1);
  }
});

// Graceful shutdown
const shutdown = async (signal) => {
  logger.info(`${signal} received — shutting down gracefully`);
  stopReminderWorker();
  server.close(async () => {
    await prisma.$disconnect();
    logger.info('Server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));

module.exports = server;
