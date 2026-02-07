const express = require("express");
const followsController = require("../controllers/follows");
const schemas = require("../schemas");
const validate = require("../middlewares/validate");
const authenticate = require("../middlewares/authenticate");

const router = express.Router();

// Follow/Unfollow routes
router.post(
  "/users/:userId/follow",
  authenticate,
  validate(schemas.follows.followUserSchema),
  followsController.followUser,
);

router.delete(
  "/users/:userId/follow",
  authenticate,
  validate(schemas.follows.followUserSchema),
  followsController.unfollowUser,
);

// Get followers and following
router.get(
  "/users/:userId/followers",
  validate(schemas.follows.paginationSchema),
  followsController.getFollowers,
);

router.get(
  "/users/:userId/following",
  validate(schemas.follows.paginationSchema),
  followsController.getFollowing,
);

module.exports = router;
