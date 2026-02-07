const express = require("express");
const commentsController = require("../controllers/comments");
const schemas = require("../schemas");
const validate = require("../middlewares/validate");
const authenticate = require("../middlewares/authenticate");

const router = express.Router();

router.post(
  "/comments",
  authenticate,
  validate(schemas.comments.createCommentSchema),
  commentsController.createComment,
);

router.get(
  "/comments",
  authenticate,
  validate(schemas.comments.getAllCommentsSchema),
  commentsController.getAllComments,
);

router.get(
  "/comments/:id",
  authenticate,
  validate(schemas.comments.commentIdParamSchema),
  commentsController.getCommentById,
);

router.patch(
  "/comments/:id",
  authenticate,
  validate(schemas.comments.updateCommentSchema),
  commentsController.updateCommentById,
);

router.delete(
  "/comments/:id",
  authenticate,
  validate(schemas.comments.commentIdParamSchema),
  commentsController.deleteCommentById,
);

router.get(
  "/posts/:postId/comments",
  authenticate,
  validate(schemas.comments.getCommentsByPostSchema),
  commentsController.getCommentsByPost,
);

module.exports = router;
