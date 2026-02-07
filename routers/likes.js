const express = require("express");
const likesController = require("../controllers/likes");
const schemas = require("../schemas");
const validate = require("../middlewares/validate");
const authenticate = require("../middlewares/authenticate");

const router = express.Router();

router.post(
  "/likes",
  authenticate,
  validate(schemas.likes.toggleLikeSchema),
  likesController.toggleLike,
);

router.get(
  "/likes/count",
  validate(schemas.likes.likesCountSchema),
  likesController.getLikesCount,
);

router.get(
  "/likes/check",
  authenticate,
  validate(schemas.likes.isLikedSchema),
  likesController.checkIfLiked,
);

router.get(
  "/users/:userId/likes",
  authenticate,
  validate(schemas.likes.getUserLikesSchema),
  likesController.getUserLikes,
);

module.exports = router;
