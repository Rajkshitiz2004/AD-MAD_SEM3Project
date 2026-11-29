const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const validate = require('../middleware/validate');
const { taskCreateSchema, taskUpdateSchema, taskStatusSchema } = require('../validators/schemas');
const {
  createTask, getTasks, getTask, updateTask, deleteTask, updateTaskStatus,
} = require('../controllers/taskController');
const { createReminder, getReminders } = require('../controllers/reminderController');
const { reminderCreateSchema } = require('../validators/schemas');

router.use(auth);

router.post('/',               validate(taskCreateSchema),  createTask);
router.get('/',                                             getTasks);
router.get('/:id',                                         getTask);
router.patch('/:id',           validate(taskUpdateSchema),  updateTask);
router.delete('/:id',                                      deleteTask);
router.patch('/:id/status',    validate(taskStatusSchema),  updateTaskStatus);
router.post('/:id/reminders',  validate(reminderCreateSchema), createReminder);
router.get('/:id/reminders',                               getReminders);

module.exports = router;
