const express  = require('express');
const router   = express.Router();
const auth     = require('../middleware/auth');
const { updateReminder, deleteReminder } = require('../controllers/reminderController');
router.patch('/:id',  auth, updateReminder);
router.delete('/:id', auth, deleteReminder);
module.exports = router;
