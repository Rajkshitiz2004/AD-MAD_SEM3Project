const prisma = require('../config/prisma');
const { success } = require('../utils/apiResponse');
const { NotFoundError, ForbiddenError, ValidationError } = require('../utils/customErrors');

async function findOwnedTask(taskId, userId) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new NotFoundError('Task');
  if (task.userId !== userId) throw new ForbiddenError();
  return task;
}

// POST /tasks/:id/reminders
async function createReminder(req, res, next) {
  try {
    const task = await findOwnedTask(req.params.id, req.user.id);
    const { scheduledAt, deliveryMethod } = req.body;

    if (new Date(scheduledAt) <= new Date()) {
      throw new ValidationError('scheduledAt must be in the future');
    }

    const reminder = await prisma.reminder.create({
      data: {
        taskId:         task.id,
        scheduledAt:    new Date(scheduledAt),
        deliveryMethod: deliveryMethod || 'LOCAL',
        status:         'PENDING',
      },
    });
    return success(res, { reminder }, 'Reminder created', 201);
  } catch (err) { next(err); }
}

// GET /tasks/:id/reminders
async function getReminders(req, res, next) {
  try {
    await findOwnedTask(req.params.id, req.user.id);
    const reminders = await prisma.reminder.findMany({
      where:   { taskId: req.params.id },
      orderBy: { scheduledAt: 'asc' },
    });
    return success(res, { reminders }, 'Reminders retrieved');
  } catch (err) { next(err); }
}

// PATCH /reminders/:id
async function updateReminder(req, res, next) {
  try {
    const reminder = await prisma.reminder.findUnique({
      where:   { id: req.params.id },
      include: { task: true },
    });
    if (!reminder) throw new NotFoundError('Reminder');
    if (reminder.task.userId !== req.user.id) throw new ForbiddenError();

    const updated = await prisma.reminder.update({
      where: { id: req.params.id },
      data: {
        scheduledAt:         req.body.scheduledAt ? new Date(req.body.scheduledAt) : undefined,
        status:              req.body.status       || undefined,
        localNotificationId: req.body.localNotificationId || undefined,
      },
    });
    return success(res, { reminder: updated }, 'Reminder updated');
  } catch (err) { next(err); }
}

// DELETE /reminders/:id
async function deleteReminder(req, res, next) {
  try {
    const reminder = await prisma.reminder.findUnique({
      where:   { id: req.params.id },
      include: { task: true },
    });
    if (!reminder) throw new NotFoundError('Reminder');
    if (reminder.task.userId !== req.user.id) throw new ForbiddenError();

    await prisma.reminder.delete({ where: { id: req.params.id } });
    return success(res, null, 'Reminder deleted');
  } catch (err) { next(err); }
}

module.exports = { createReminder, getReminders, updateReminder, deleteReminder };
