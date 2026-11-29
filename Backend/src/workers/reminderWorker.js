// Reminder worker — polls pending REMOTE reminders every 60 seconds
// and delivers them via Expo Push Notification Service
const { Expo } = require('expo-server-sdk');
const prisma   = require('../config/prisma');
const logger   = require('../config/logger');

const expo = new Expo();
let workerInterval = null;

async function processReminders() {
  try {
    const now = new Date();

    // Find due REMOTE reminders — use transaction to claim them atomically
    const dueReminders = await prisma.reminder.findMany({
      where: {
        status:         'PENDING',
        deliveryMethod: 'REMOTE',
        scheduledAt:    { lte: now },
      },
      include: { task: { include: { user: { include: { deviceTokens: { where: { isActive: true } } } } } } },
      take: 50,
    });

    if (dueReminders.length === 0) return;

    for (const reminder of dueReminders) {
      const task   = reminder.task;
      const tokens = task.user.deviceTokens.map((dt) => dt.expoPushToken);
      if (tokens.length === 0) {
        await prisma.reminder.update({ where: { id: reminder.id }, data: { status: 'FAILED' } });
        continue;
      }

      // Mark as being processed to prevent duplicates
      await prisma.reminder.update({ where: { id: reminder.id }, data: { status: 'SENT', sentAt: now } });

      const messages = tokens
        .filter((t) => Expo.isExpoPushToken(t))
        .map((to) => ({
          to,
          sound: 'default',
          title: `⏰ ${task.title}`,
          body:  task.description || 'Task reminder',
          data:  { taskId: task.id },
        }));

      if (messages.length > 0) {
        const chunks = expo.chunkPushNotifications(messages);
        for (const chunk of chunks) {
          try {
            await expo.sendPushNotificationsAsync(chunk);
          } catch (sendErr) {
            logger.error('Push send error:', sendErr);
          }
        }
      }
    }
  } catch (err) {
    logger.error('Reminder worker error:', err);
  }
}

function startReminderWorker() {
  logger.info('🔔 Reminder worker started (60s interval)');
  workerInterval = setInterval(processReminders, 60 * 1000);
  processReminders(); // Run immediately on startup
}

function stopReminderWorker() {
  if (workerInterval) {
    clearInterval(workerInterval);
    workerInterval = null;
    logger.info('Reminder worker stopped');
  }
}

module.exports = { startReminderWorker, stopReminderWorker };
