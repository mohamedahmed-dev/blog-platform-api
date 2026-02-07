const CommentService = require("../services/comments");
const EmailService = require("../services/email");
const NotificationService = require("../services/notifications");
const Post = require("../models/posts");
const Comment = require("../models/comments");
const User = require("../models/users");
const APIError = require("../utils/APIError");

const createComment = async (req, res) => {
  const comment = await CommentService.createComment(req.body, req.user.userId);

  try {
    const { postId, parentCommentId } = req.body;
    const [post, commenter] = await Promise.all([
      Post.findById(postId).select("title userId"),
      User.findById(req.user.userId).select("name email"),
    ]);

    if (post && commenter) {
      if (parentCommentId) {
        const parentComment = await Comment.findById(parentCommentId).select(
          "userId content postId",
        );

        if (parentComment) {
          const commentAuthor = await User.findById(parentComment.userId).select(
            "name email",
          );

          if (
            commentAuthor &&
            commentAuthor._id.toString() !== commenter._id.toString()
          ) {
            await EmailService.sendReplyNotification(
              commentAuthor,
              commenter,
              parentComment,
              comment,
            );

            await NotificationService.createNotification({
              userId: commentAuthor._id,
              type: "reply",
              relatedUserId: commenter._id,
              relatedPostId: post._id,
              relatedCommentId: parentComment._id,
            });
          }
        }
      } else {
        const postAuthor = await User.findById(post.userId).select(
          "name email",
        );

        if (
          postAuthor &&
          postAuthor._id.toString() !== commenter._id.toString()
        ) {
          await EmailService.sendCommentNotification(
            postAuthor,
            commenter,
            post,
            comment,
          );

          await NotificationService.createNotification({
            userId: postAuthor._id,
            type: "comment",
            relatedUserId: commenter._id,
            relatedPostId: post._id,
            relatedCommentId: comment._id,
          });
        }
      }
    }
  } catch (error) {
    console.error("Failed to send comment/reply notification:", error);
  }

  res.status(201).json({
    message: "Comment created successfully",
    data: comment,
  });
};

const getAllComments = async (req, res) => {
  const result = await CommentService.getAllComments(
    req.query,
    req.query.postId,
    req.user.userId,
  );

  res.json({ message: "Comments fetched successfully", ...result });
};

const getCommentById = async (req, res) => {
  const comment = await CommentService.getCommentById(
    req.params.id,
    req.user.userId,
  );

  if (!comment) throw new APIError("Comment not found", 404);

  res.json({ message: "Comment fetched successfully", data: comment });
};

const updateCommentById = async (req, res) => {
  const comment = await CommentService.updateCommentById(
    req.params.id,
    req.body,
    req.user.userId,
  );

  if (!comment) throw new APIError("Comment not found", 404);

  res.json({ message: "Comment updated successfully", data: comment });
};

const deleteCommentById = async (req, res) => {
  const comment = await CommentService.deleteCommentById(
    req.params.id,
    req.user.userId,
  );

  if (!comment) throw new APIError("Comment not found", 404);

  res.json({ message: "Comment deleted successfully" });
};

const getCommentsByPost = async (req, res) => {
  const result = await CommentService.getCommentsByPost(
    req.params.postId,
    req.user.userId,
    req.query,
  );

  res.json({ message: "Comments fetched successfully", ...result });
};

module.exports = {
  createComment,
  getAllComments,
  getCommentById,
  updateCommentById,
  deleteCommentById,
  getCommentsByPost,
};
