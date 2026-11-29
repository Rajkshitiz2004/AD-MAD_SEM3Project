const prisma = require('../config/prisma');
const { success } = require('../utils/apiResponse');

// POST /notifications/register-device
async function registerDevice(req, res, next) {
  try {
    const { expoPushToken } = req.body;
    const deviceToken = await prisma.deviceToken.upsert({
      where:  { expoPushToken },
      update: { userId: req.user.id, isActive: true },
      create: { userId: req.user.id, expoPushToken, isActive: true },
    });
    return success(res, { deviceToken }, 'Device token registered', 201);
  } catch (err) { next(err); }
}

// DELETE /notifications/devices/:id
async function removeDevice(req, res, next) {
  try {
    await prisma.deviceToken.updateMany({
      where: { id: req.params.id, userId: req.user.id },
      data:  { isActive: false },
    });
    return success(res, null, 'Device token removed');
  } catch (err) { next(err); }
}

module.exports = { registerDevice, removeDevice };
