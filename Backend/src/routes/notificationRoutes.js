const express  = require('express');
const router   = express.Router();
const auth     = require('../middleware/auth');
const validate = require('../middleware/validate');
const { deviceTokenSchema } = require('../validators/schemas');
const { registerDevice, removeDevice } = require('../controllers/notificationController');
router.post('/register-device', auth, validate(deviceTokenSchema), registerDevice);
router.delete('/devices/:id',   auth, removeDevice);
module.exports = router;
