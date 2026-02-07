const NotificationService = require("../services/notifications");
const APIError = require("../utils/APIError");

const getUserNotifications = async (req, res) => {
  const result = await NotificationService.getUserNotifications(
    req.user.userId,
    req.query,
  );

  res.json({
    message: "Notifications fetched successfully",
    ...result,
  });
};

const getUnreadCount = async (req, res) => {
  const count = await NotificationService.getUnreadCount(req.user.userId);

  res.json({
    message: "Unread count fetched",
    data: { unreadCount: count },
  });
};

const markAsRead = async (req, res) => {
  const { notificationId } = req.params;
  const notification = await NotificationService.markAsRead(
    notificationId,
    req.user.userId,
  );

  res.json({
    message: "Notification marked as read",
    data: notification,
  });
};

const markAllAsRead = async (req, res) => {
  const result = await NotificationService.markAllAsRead(req.user.userId);

  res.json({
    message: "All notifications marked as read",
    data: result,
  });
};

const deleteNotification = async (req, res) => {
  const { notificationId } = req.params;
  await NotificationService.deleteNotification(notificationId, req.user.userId);

  res.json({
    message: "Notification deleted successfully",
  });
};

module.exports = {
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
