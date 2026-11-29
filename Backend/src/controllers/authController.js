const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const prisma = require('../config/prisma');
const { UnauthorizedError } = require('../utils/customErrors');

const oauthClient = new OAuth2Client(config.googleClientId);

// Verify Google idToken and return payload
async function verifyGoogleToken(idToken) {
  const ticket = await oauthClient.verifyIdToken({
    idToken,
    audience: config.googleClientId,
  });
  return ticket.getPayload();
}

// Generate application JWT
function generateJWT(userId) {
  return jwt.sign({ userId }, config.jwtSecret, { expiresIn: config.jwtExpires });
}

// POST /auth/google
async function googleAuth(req, res, next) {
  try {
    const { idToken } = req.body;
    const payload = await verifyGoogleToken(idToken);

    const { sub: googleId, name, email, picture: profilePicture } = payload;

    const user = await prisma.user.upsert({
      where:  { googleId },
      update: { name, email, profilePicture },
      create: { googleId, name, email, profilePicture },
    });

    const token = generateJWT(user.id);

    return res.status(200).json({
      success: true,
      message: 'Authentication successful',
      data: { token, user },
    });
  } catch (err) {
    if (err.message && err.message.toLowerCase().includes('token')) {
      return next(new UnauthorizedError('Invalid Google token'));
    }
    next(err);
  }
}

// GET /auth/me
async function getMe(req, res) {
  return res.status(200).json({ success: true, message: 'User retrieved', data: { user: req.user } });
}

// POST /auth/logout
async function logout(req, res) {
  // JWT is stateless; logout is handled on client side.
  // Optionally invalidate all device tokens for user.
  await prisma.deviceToken.updateMany({
    where: { userId: req.user.id },
    data:  { isActive: false },
  });
  return res.status(200).json({ success: true, message: 'Logged out successfully', data: null });
}

module.exports = { googleAuth, getMe, logout };
