const express = require("express");
const notificationsController = require("../controllers/notifications");
const schemas = require("../schemas");
const validate = require("../middlewares/validate");
const authenticate = require("../middlewares/authenticate");

const router = express.Router();

// Get user notifications
router.get(
  "/notifications",
  authenticate,
  validate(schemas.notifications.paginationSchema),
  notificationsController.getUserNotifications,
);

// Get unread count
router.get(
  "/notifications/unread-count",
  authenticate,
  notificationsController.getUnreadCount,
);

// Mark notification as read
router.patch(
  "/notifications/:notificationId/read",
  authenticate,
  validate(schemas.notifications.notificationIdSchema),
  notificationsController.markAsRead,
);

// Mark all notifications as read
router.patch(
  "/notifications/read-all",
  authenticate,
  notificationsController.markAllAsRead,
);

// Delete notification
router.delete(
  "/notifications/:notificationId",
  authenticate,
  validate(schemas.notifications.notificationIdSchema),
  notificationsController.deleteNotification,
);

module.exports = router;
