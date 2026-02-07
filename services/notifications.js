const Notification = require("../models/notifications");
const User = require("../models/users");
const Post = require("../models/posts");
const Comment = require("../models/comments");
const APIError = require("../utils/APIError");

const createNotification = async (notificationData) => {
  // Validate required fields
  const { userId, type, relatedUserId } = notificationData;

  if (!userId || !type || !relatedUserId) {
    throw new APIError("Missing required notification fields", 400);
  }

  // Prevent self-notifications
  if (userId.toString() === relatedUserId.toString()) {
    return null;
  }

  // Create notification
  const notification = await Notification.create(notificationData);
  return notification.populate(["relatedUserId", "relatedPostId", "relatedCommentId"]);
};

const getUserNotifications = async (userId, query = {}) => {
  let { page = 1, limit = 10, read } = query;
  page = Number(page);
  limit = Number(limit);

  const filter = { userId };
  if (read !== undefined) {
    filter.read = read === "true";
  }

  const notificationsPromise = Notification.find(filter)
    .populate("relatedUserId", "name email profilePicture")
    .populate("relatedPostId", "title")
    .populate("relatedCommentId", "content")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const totalPromise = Notification.countDocuments(filter);

  const [notifications, total] = await Promise.all([
    notificationsPromise,
    totalPromise,
  ]);

  return {
    notifications,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const markAsRead = async (notificationId, userId) => {
  const notification = await Notification.findByIdAndUpdate(
    notificationId,
    { read: true },
    { new: true },
  ).populate(["relatedUserId", "relatedPostId", "relatedCommentId"]);

  if (!notification || notification.userId.toString() !== userId.toString()) {
    throw new APIError("Notification not found or unauthorized", 404);
  }

  return notification;
};

const markAllAsRead = async (userId) => {
  const result = await Notification.updateMany(
    { userId, read: false },
    { read: true },
  );

  return {
    modifiedCount: result.modifiedCount,
    message: `${result.modifiedCount} notification(s) marked as read`,
  };
};

const deleteNotification = async (notificationId, userId) => {
  const notification = await Notification.findById(notificationId);

  if (!notification || notification.userId.toString() !== userId.toString()) {
    throw new APIError("Notification not found or unauthorized", 404);
  }

  await Notification.deleteOne({ _id: notificationId });
  return notification;
};

const getUnreadCount = async (userId) => {
  return Notification.countDocuments({ userId, read: false });
};

module.exports = {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
};
