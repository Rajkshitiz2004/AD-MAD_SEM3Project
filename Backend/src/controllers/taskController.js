const prisma = require('../config/prisma');
const { success, error } = require('../utils/apiResponse');
const { NotFoundError, ForbiddenError } = require('../utils/customErrors');

// Helper: ensure task belongs to requesting user
async function findOwnedTask(taskId, userId) {
  const task = await prisma.task.findUnique({ where: { id: taskId }, include: { category: true } });
  if (!task) throw new NotFoundError('Task');
  if (task.userId !== userId) throw new ForbiddenError();
  return task;
}

// POST /tasks
async function createTask(req, res, next) {
  try {
    const { title, description, categoryId, priority, dueAt } = req.body;
    const task = await prisma.task.create({
      data: {
        userId: req.user.id,
        title,
        description: description || null,
        categoryId:  categoryId  || null,
        priority:    priority    || 'MEDIUM',
        dueAt:       dueAt ? new Date(dueAt) : null,
      },
      include: { category: true },
    });
    return success(res, { task }, 'Task created', 201);
  } catch (err) { next(err); }
}

// GET /tasks
async function getTasks(req, res, next) {
  try {
    const userId = req.user.id;
    const {
      status, priority, categoryId,
      search, filter,
      sortBy = 'createdAt', sortOrder = 'desc',
      page = 1, limit = 50,
    } = req.query;

    const where = { userId };

    // Status filter
    if (status && ['PENDING', 'COMPLETED'].includes(status)) {
      where.status = status;
    }

    // Priority filter
    if (priority && ['LOW', 'MEDIUM', 'HIGH'].includes(priority)) {
      where.priority = priority;
    }

    // Category filter
    if (categoryId) {
      where.categoryId = categoryId === 'none' ? null : categoryId;
    }

    // Quick filters
    const now = new Date();
    const startOfToday = new Date(now); startOfToday.setHours(0, 0, 0, 0);
    const endOfToday   = new Date(now); endOfToday.setHours(23, 59, 59, 999);

    if (filter === 'today') {
      where.dueAt  = { gte: startOfToday, lte: endOfToday };
      where.status = 'PENDING';
    } else if (filter === 'upcoming') {
      where.dueAt  = { gt: endOfToday };
      where.status = 'PENDING';
    } else if (filter === 'overdue') {
      where.dueAt  = { lt: startOfToday };
      where.status = 'PENDING';
    } else if (filter === 'completed') {
      where.status = 'COMPLETED';
    } else if (filter === 'pending') {
      where.status = 'PENDING';
    }

    // Full-text search
    if (search) {
      where.OR = [
        { title:       { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Sorting
    const allowedSort  = ['createdAt', 'updatedAt', 'dueAt', 'title', 'priority'];
    const allowedOrder = ['asc', 'desc'];
    const orderBy = allowedSort.includes(sortBy)
      ? { [sortBy]: allowedOrder.includes(sortOrder) ? sortOrder : 'desc' }
      : { createdAt: 'desc' };

    const pageNum  = Math.max(1, parseInt(page, 10));
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * pageSize;

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({ where, include: { category: true }, orderBy, skip, take: pageSize }),
      prisma.task.count({ where }),
    ]);

    return success(res, { tasks }, 'Tasks retrieved', 200, {
      total, page: pageNum, limit: pageSize, totalPages: Math.ceil(total / pageSize),
    });
  } catch (err) { next(err); }
}

// GET /tasks/:id
async function getTask(req, res, next) {
  try {
    const task = await findOwnedTask(req.params.id, req.user.id);
    return success(res, { task }, 'Task retrieved');
  } catch (err) { next(err); }
}

// PATCH /tasks/:id
async function updateTask(req, res, next) {
  try {
    await findOwnedTask(req.params.id, req.user.id);
    const { title, description, categoryId, priority, dueAt } = req.body;
    const updateData = {};
    if (title       !== undefined) updateData.title       = title;
    if (description !== undefined) updateData.description = description;
    if (categoryId  !== undefined) updateData.categoryId  = categoryId;
    if (priority    !== undefined) updateData.priority    = priority;
    if (dueAt       !== undefined) updateData.dueAt       = dueAt ? new Date(dueAt) : null;

    const task = await prisma.task.update({
      where:   { id: req.params.id },
      data:    updateData,
      include: { category: true },
    });
    return success(res, { task }, 'Task updated');
  } catch (err) { next(err); }
}

// DELETE /tasks/:id
async function deleteTask(req, res, next) {
  try {
    await findOwnedTask(req.params.id, req.user.id);
    await prisma.task.delete({ where: { id: req.params.id } });
    return success(res, null, 'Task deleted');
  } catch (err) { next(err); }
}

// PATCH /tasks/:id/status
async function updateTaskStatus(req, res, next) {
  try {
    await findOwnedTask(req.params.id, req.user.id);
    const { status } = req.body;
    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        status,
        completedAt: status === 'COMPLETED' ? new Date() : null,
      },
      include: { category: true },
    });

    // Cancel pending reminders when task is completed
    if (status === 'COMPLETED') {
      await prisma.reminder.updateMany({
        where: { taskId: req.params.id, status: 'PENDING' },
        data:  { status: 'CANCELLED' },
      });
    }

    return success(res, { task }, `Task marked as ${status.toLowerCase()}`);
  } catch (err) { next(err); }
}

module.exports = { createTask, getTasks, getTask, updateTask, deleteTask, updateTaskStatus };
