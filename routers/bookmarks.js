const express = require("express");
const bookmarksController = require("../controllers/bookmarks");
const schemas = require("../schemas");
const validate = require("../middlewares/validate");
const authenticate = require("../middlewares/authenticate");

const router = express.Router();

// Bookmark routes
router.post(
  "/posts/:postId/bookmark",
  authenticate,
  validate(schemas.bookmarks.toggleBookmarkSchema),
  bookmarksController.toggleBookmark,
);

router.delete(
  "/posts/:postId/bookmark",
  authenticate,
  validate(schemas.bookmarks.toggleBookmarkSchema),
  bookmarksController.toggleBookmark,
);

// Get user's bookmarks
router.get(
  "/bookmarks",
  authenticate,
  validate(schemas.bookmarks.paginationSchema),
  bookmarksController.getUserBookmarks,
);

module.exports = router;
