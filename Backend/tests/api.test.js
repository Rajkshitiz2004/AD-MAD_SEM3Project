const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const prisma = require('../src/config/prisma');
const config = require('../src/config/env');

describe('ToDo Backend API Test Suite', () => {
  let testUser;
  let testToken;
  let otherUser;
  let otherToken;
  let createdCategory;
  let createdTask;

  beforeAll(async () => {
    // Clean up any test users
    await prisma.user.deleteMany({
      where: {
        email: { in: ['testuser@example.com', 'otheruser@example.com'] },
      },
    });

    testUser = await prisma.user.create({
      data: {
        googleId: 'test-google-id-12345',
        name: 'Test Student',
        email: 'testuser@example.com',
        profilePicture: 'https://example.com/avatar.png',
      },
    });

    otherUser = await prisma.user.create({
      data: {
        googleId: 'other-google-id-67890',
        name: 'Other Student',
        email: 'otheruser@example.com',
      },
    });

    testToken = jwt.sign({ userId: testUser.id }, config.jwtSecret, { expiresIn: '1h' });
    otherToken = jwt.sign({ userId: otherUser.id }, config.jwtSecret, { expiresIn: '1h' });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: { in: ['testuser@example.com', 'otheruser@example.com'] },
      },
    });
    await prisma.$disconnect();
  });

  // 1. Health Endpoint
  describe('GET /api/v1/health', () => {
    it('should return health status', async () => {
      const res = await request(app).get('/api/v1/health');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('healthy');
    });
  });

  // 2. Auth & Protected Route Verification
  describe('Authentication Middleware', () => {
    it('should reject unauthenticated requests to protected endpoints', async () => {
      const res = await request(app).get('/api/v1/auth/me');
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should return user details with valid JWT', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${testToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe('testuser@example.com');
    });
  });

  // 3. Category Management
  describe('Category APIs', () => {
    it('should create a new category', async () => {
      const res = await request(app)
        .post('/api/v1/categories')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          name: 'College Projects',
          color: '#6750A4',
          icon: 'school',
        });
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.category.name).toBe('College Projects');
      createdCategory = res.body.data.category;
    });

    it('should list categories for the authenticated user', async () => {
      const res = await request(app)
        .get('/api/v1/categories')
        .set('Authorization', `Bearer ${testToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.categories.length).toBeGreaterThan(0);
    });
  });

  // 4. Task CRUD Operations
  describe('Task APIs', () => {
    it('should create a task with category, priority, and due date', async () => {
      const due = new Date(Date.now() + 86400000).toISOString();
      const res = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          title: 'Complete Mobile Application Project',
          description: 'Submit third semester project code and documentation',
          categoryId: createdCategory.id,
          priority: 'HIGH',
          dueAt: due,
        });
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.task.title).toBe('Complete Mobile Application Project');
      expect(res.body.data.task.priority).toBe('HIGH');
      createdTask = res.body.data.task;
    });

    it('should retrieve task list with search & filter parameters', async () => {
      const res = await request(app)
        .get('/api/v1/tasks?search=Mobile&priority=HIGH')
        .set('Authorization', `Bearer ${testToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.tasks.length).toBe(1);
    });

    it('should toggle task status to COMPLETED and record completedAt', async () => {
      const res = await request(app)
        .patch(`/api/v1/tasks/${createdTask.id}/status`)
        .set('Authorization', `Bearer ${testToken}`)
        .send({ status: 'COMPLETED' });
      expect(res.statusCode).toBe(200);
      expect(res.body.data.task.status).toBe('COMPLETED');
      expect(res.body.data.task.completedAt).not.toBeNull();
    });

    it('should prevent cross-user access to task details', async () => {
      const res = await request(app)
        .get(`/api/v1/tasks/${createdTask.id}`)
        .set('Authorization', `Bearer ${otherToken}`);
      expect(res.statusCode).toBe(403);
    });
  });

  // 5. Dashboard Calculations
  describe('Dashboard APIs', () => {
    it('should accurately calculate total, completed, and percentages', async () => {
      const res = await request(app)
        .get('/api/v1/dashboard/stats')
        .set('Authorization', `Bearer ${testToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.stats.total).toBeGreaterThanOrEqual(1);
      expect(res.body.data.stats.completed).toBeGreaterThanOrEqual(1);
      expect(res.body.data.stats.completionPercentage).toBeGreaterThanOrEqual(0);
    });
  });

  // 6. Reminders
  describe('Reminder APIs', () => {
    it('should schedule a reminder for a task', async () => {
      const scheduledAt = new Date(Date.now() + 3600000).toISOString();
      const res = await request(app)
        .post(`/api/v1/tasks/${createdTask.id}/reminders`)
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          scheduledAt,
          deliveryMethod: 'LOCAL',
        });
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.reminder.deliveryMethod).toBe('LOCAL');
    });
  });

  // 7. Cleanup & Cascade Behavior
  describe('Delete operations & cascading', () => {
    it('should delete task successfully', async () => {
      const res = await request(app)
        .delete(`/api/v1/tasks/${createdTask.id}`)
        .set('Authorization', `Bearer ${testToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should delete category without throwing constraint errors', async () => {
      const res = await request(app)
        .delete(`/api/v1/categories/${createdCategory.id}`)
        .set('Authorization', `Bearer ${testToken}`);
      expect(res.statusCode).toBe(200);
    });
  });
});
