const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const { getCalendarTasks } = require('../controllers/calendarController');
router.get('/tasks', auth, getCalendarTasks);
module.exports = router;
