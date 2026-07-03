const prisma = require('../config/db');

async function createNotification({ userId, title, message, type }) {
  try {
    await prisma.notification.create({
      data: { userId, title, message, type },
    });
  } catch (err) {
    console.error('Notification failed:', err.message);
  }
}

module.exports = { createNotification };
