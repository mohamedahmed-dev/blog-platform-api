const Comment = require("../models/comments");
const Post = require("../models/posts");
const APIError = require("../utils/APIError");
const sanitizeHtml = require("sanitize-html");

const MAX_COMMENT_DEPTH = 3;

const getCommentDepth = async (commentId) => {
  let depth = 1;
  let current = await Comment.findById(commentId).select("parentCommentId");

  if (!current) {
    return null;
  }

  while (current.parentCommentId) {
    depth += 1;
    current = await Comment.findById(current.parentCommentId).select(
      "parentCommentId",
    );

    if (!current) {
      break;
    }
  }

  return depth;
};

const createComment = async (commentData, userId) => {
  const { postId, parentCommentId } = commentData;

  const post = await Post.findById(postId).select("userId");
  if (!post) {
    throw new APIError("Post not found", 404);
  }

  if (parentCommentId) {
    const parentComment = await Comment.findById(parentCommentId).select(
      "postId parentCommentId",
    );

    if (!parentComment) {
      throw new APIError("Parent comment not found", 404);
    }

    if (parentComment.postId.toString() !== postId.toString()) {
      throw new APIError("Parent comment must belong to the same post", 400);
    }

    const depth = await getCommentDepth(parentCommentId);
    if (depth && depth >= MAX_COMMENT_DEPTH) {
      throw new APIError("Maximum comment depth reached", 400);
    }
  }

  // Sanitize content
  if (commentData.content) {
    commentData.content = sanitizeHtml(commentData.content, {
      allowedTags: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],
      allowedAttributes: {
        a: ['href']
      }
    });
  }

  const comment = await Comment.create({ ...commentData, userId });
  return comment;
};

const formatCommentsWithOwnership = (comments, userId) => {
  return comments.map((comment) => {
    const commentObj = comment.toObject();
    commentObj.isOwner =
      commentObj.userId &&
      commentObj.userId._id &&
      commentObj.userId._id.toString() === userId.toString();
    return commentObj;
  });
};

const getAllComments = async (query = {}, postId, userId) => {
  let { page = 1, limit = 10, postId: queryPostId } = query;

  page = Number(page);
  limit = Number(limit);

  const filter = {};

  const targetPostId = postId || queryPostId;
  if (targetPostId) {
    filter.postId = targetPostId;
  }

  const commentsPromise = Comment.find(filter)
    .populate("userId", "name email")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const totalPromise = Comment.countDocuments(filter);

  const [comments, total] = await Promise.all([commentsPromise, totalPromise]);

  const commentsWithOwnership = formatCommentsWithOwnership(comments, userId);

  return {
    comments: commentsWithOwnership,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getCommentById = async (id, userId) => {
  const comment = await Comment.findById(id).populate("userId", "name email");

  if (!comment) {
    return null;
  }

  const commentObj = comment.toObject();
  commentObj.isOwner =
    commentObj.userId &&
    commentObj.userId._id &&
    commentObj.userId._id.toString() === userId.toString();

  return commentObj;
};

const updateCommentById = async (id, commentData, userId) => {
  const comment = await Comment.findById(id);

  if (!comment) {
    return null;
  }

  if (comment.userId.toString() !== userId.toString()) {
    throw new APIError("You can only update your own comments", 403);
  }

  // Sanitize content
  if (commentData.content) {
    comment.content = sanitizeHtml(commentData.content, {
      allowedTags: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],
      allowedAttributes: {
        a: ['href']
      }
    });
  } else {
    comment.content = commentData.content;
  }
  
  comment.isEdited = true;
  comment.editedAt = new Date();

  await comment.save();

  return comment;
};

const collectCommentTreeIds = async (rootId) => {
  const ids = new Set([rootId.toString()]);
  const stack = [rootId];

  while (stack.length) {
    const currentId = stack.pop();
    const children = await Comment.find({ parentCommentId: currentId }).select(
      "_id",
    );

    children.forEach((child) => {
      const childIdStr = child._id.toString();
      if (!ids.has(childIdStr)) {
        ids.add(childIdStr);
        stack.push(child._id);
      }
    });
  }

  return Array.from(ids);
};

const deleteCommentById = async (id, userId) => {
  const comment = await Comment.findById(id);

  if (!comment) {
    return null;
  }

  if (comment.userId.toString() !== userId.toString()) {
    const post = await Post.findById(comment.postId).select("userId");
    if (!post) {
      throw new APIError("Post not found", 404);
    }

    if (post.userId.toString() !== userId.toString()) {
      throw new APIError("You can only delete your own comments", 403);
    }
  }

  const idsToDelete = await collectCommentTreeIds(id);
  await Comment.deleteMany({ _id: { $in: idsToDelete } });

  return comment;
};

const getCommentsByPost = (postId, userId, query = {}) =>
  getAllComments(query, postId, userId);

module.exports = {
  createComment,
  getAllComments,
  getCommentById,
  updateCommentById,
  deleteCommentById,
  getCommentsByPost,
};
