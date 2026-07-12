const Notification = require('../models/Notification');
const { sendEmail, emailTemplates } = require('../config/mailer');
const User = require('../models/User');

// Create in-app notification
const createNotification = async ({ userId, title, message, type = 'system', link = '', priority = 'medium' }) => {
  try {
    const notification = await Notification.create({
      user: userId,
      title,
      message,
      type,
      link,
      priority,
    });
    return notification;
  } catch (error) {
    console.error('Notification creation error:', error.message);
    return null;
  }
};

// Send notification (in-app + email if enabled)
const sendNotification = async ({ userId, title, message, type = 'system', link = '', priority = 'medium', sendEmailNotif = false }) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    // Create in-app notification
    if (user.notificationPreferences?.inApp) {
      await createNotification({ userId, title, message, type, link, priority });
    }

    // Send email notification if enabled
    if (sendEmailNotif && user.notificationPreferences?.email) {
      try {
        await sendEmail({
          to: user.email,
          subject: title,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h2 style="color: #667eea;">${title}</h2>
              <p style="color: #666;">${message}</p>
              ${link ? `<a href="${process.env.CLIENT_URL}${link}" style="background: #667eea; color: white; padding: 10px 20px; text-decoration: none; border-radius: 6px; display: inline-block; margin-top: 16px;">View Details</a>` : ''}
            </div>
          `,
        });
      } catch (emailError) {
        console.error('Email notification failed:', emailError.message);
      }
    }
  } catch (error) {
    console.error('Send notification error:', error.message);
  }
};

// Bulk notifications
const sendBulkNotifications = async (userIds, notificationData) => {
  const promises = userIds.map((userId) =>
    sendNotification({ ...notificationData, userId })
  );
  await Promise.allSettled(promises);
};

// Mark notifications as read
const markAsRead = async (notificationIds, userId) => {
  return Notification.updateMany(
    { _id: { $in: notificationIds }, user: userId },
    { isRead: true }
  );
};

// Get user notifications
const getUserNotifications = async (userId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const [notifications, total] = await Promise.all([
    Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments({ user: userId }),
  ]);
  const unreadCount = await Notification.countDocuments({ user: userId, isRead: false });
  return { notifications, total, unreadCount };
};

module.exports = {
  createNotification,
  sendNotification,
  sendBulkNotifications,
  markAsRead,
  getUserNotifications,
};
