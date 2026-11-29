require('dotenv').config();
const express     = require('express');
const cors        = require('cors');
const helmet      = require('helmet');
const morgan      = require('morgan');
const rateLimit   = require('express-rate-limit');

const config      = require('./config/env');
const errorHandler = require('./middleware/errorHandler');

// Route modules
const authRoutes          = require('./routes/authRoutes');
const taskRoutes          = require('./routes/taskRoutes');
const categoryRoutes      = require('./routes/categoryRoutes');
const dashboardRoutes     = require('./routes/dashboardRoutes');
const calendarRoutes      = require('./routes/calendarRoutes');
const reminderRoutes      = require('./routes/reminderRoutes');
const notificationRoutes  = require('./routes/notificationRoutes');

const app = express();

// ─── Security & Utility Middleware ───────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Auth-specific rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { success: false, message: 'Too many auth requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders:   false,
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.get('/api/v1/health', (req, res) => {
  res.json({ success: true, message: 'ToDo API is healthy', timestamp: new Date().toISOString() });
});

app.use('/api/v1/auth',          authLimiter, authRoutes);
app.use('/api/v1/tasks',                      taskRoutes);
app.use('/api/v1/categories',                 categoryRoutes);
app.use('/api/v1/dashboard',                  dashboardRoutes);
app.use('/api/v1/calendar',                   calendarRoutes);
app.use('/api/v1/reminders',                  reminderRoutes);
app.use('/api/v1/notifications',              notificationRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Centralised error handler (always last)
app.use(errorHandler);

module.exports = app;
