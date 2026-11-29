const prisma = require('../config/prisma');
const { success } = require('../utils/apiResponse');

// GET /dashboard/stats
async function getDashboardStats(req, res, next) {
  try {
    const userId = req.user.id;
    const now    = new Date();
    const startOfToday = new Date(now); startOfToday.setHours(0, 0, 0, 0);
    const endOfToday   = new Date(now); endOfToday.setHours(23, 59, 59, 999);

    const [
      total,
      completed,
      pending,
      overdue,
      dueToday,
      upcoming,
      categoryStats,
    ] = await Promise.all([
      prisma.task.count({ where: { userId } }),
      prisma.task.count({ where: { userId, status: 'COMPLETED' } }),
      prisma.task.count({ where: { userId, status: 'PENDING' } }),
      prisma.task.count({ where: { userId, status: 'PENDING', dueAt: { lt: startOfToday } } }),
      prisma.task.count({ where: { userId, status: 'PENDING', dueAt: { gte: startOfToday, lte: endOfToday } } }),
      prisma.task.count({ where: { userId, status: 'PENDING', dueAt: { gt: endOfToday } } }),
      prisma.category.findMany({
        where:   { userId },
        include: { _count: { select: { tasks: true } } },
      }),
    ]);

    const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return success(res, {
      stats: { total, completed, pending, overdue, dueToday, upcoming, completionPercentage },
      categoryDistribution: categoryStats.map((c) => ({
        id:    c.id,
        name:  c.name,
        color: c.color,
        icon:  c.icon,
        count: c._count.tasks,
      })),
    }, 'Dashboard stats retrieved');
  } catch (err) { next(err); }
}

module.exports = { getDashboardStats };
