const express = require('express');
const router  = express.Router();
const validate = require('../middleware/validate');
const { googleAuthSchema } = require('../validators/schemas');
const { googleAuth, getMe, logout } = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

router.post('/google',  validate(googleAuthSchema), googleAuth);
router.get('/me',       authMiddleware, getMe);
router.post('/logout',  authMiddleware, logout);

module.exports = router;
