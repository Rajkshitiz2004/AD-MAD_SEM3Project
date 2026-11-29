const prisma = require('../config/prisma');
const { success } = require('../utils/apiResponse');
const { ValidationError } = require('../utils/customErrors');

// GET /calendar/tasks?from=ISO&to=ISO
async function getCalendarTasks(req, res, next) {
  try {
    const userId = req.user.id;
    const { from, to } = req.query;

    if (!from || !to) throw new ValidationError('from and to query params are required (ISO 8601)');

    const tasks = await prisma.task.findMany({
      where: {
        userId,
        dueAt: { gte: new Date(from), lte: new Date(to) },
      },
      include: { category: true },
      orderBy: { dueAt: 'asc' },
    });

    // Group by date string (YYYY-MM-DD) for calendar markers
    const grouped = {};
    for (const task of tasks) {
      const dateKey = task.dueAt.toISOString().split('T')[0];
      if (!grouped[dateKey]) grouped[dateKey] = [];
      grouped[dateKey].push(task);
    }

    return success(res, { tasks, grouped }, 'Calendar tasks retrieved');
  } catch (err) { next(err); }
}

module.exports = { getCalendarTasks };
