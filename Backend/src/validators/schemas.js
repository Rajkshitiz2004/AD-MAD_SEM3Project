const { z } = require('zod');

const googleAuthSchema = z.object({
  idToken: z.string().min(1, 'idToken is required'),
});

const taskCreateSchema = z.object({
  title:       z.string().min(1).max(255),
  description: z.string().max(2000).optional().nullable(),
  categoryId:  z.string().uuid().optional().nullable(),
  priority:    z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  dueAt:       z.string().datetime().optional().nullable(),
});

const taskUpdateSchema = taskCreateSchema.partial();

const taskStatusSchema = z.object({
  status: z.enum(['PENDING', 'COMPLETED']),
});

const categoryCreateSchema = z.object({
  name:  z.string().min(1).max(100),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#6750A4'),
  icon:  z.string().max(50).optional().nullable(),
});

const categoryUpdateSchema = categoryCreateSchema.partial();

const reminderCreateSchema = z.object({
  scheduledAt:    z.string().datetime(),
  deliveryMethod: z.enum(['LOCAL', 'REMOTE']).default('LOCAL'),
});

const deviceTokenSchema = z.object({
  expoPushToken: z.string().min(1),
});

module.exports = {
  googleAuthSchema,
  taskCreateSchema,
  taskUpdateSchema,
  taskStatusSchema,
  categoryCreateSchema,
  categoryUpdateSchema,
  reminderCreateSchema,
  deviceTokenSchema,
};
