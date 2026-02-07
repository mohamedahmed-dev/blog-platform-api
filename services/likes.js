const Like = require("../models/likes");
const Post = require("../models/posts");
const Comment = require("../models/comments");
const APIError = require("../utils/APIError");

const assertTargetExists = async (targetType, targetId) => {
  if (targetType === "Post") {
    const post = await Post.findById(targetId).select("_id");
    if (!post) throw new APIError("Post not found", 404);
    return;
  }

  if (targetType === "Comment") {
    const comment = await Comment.findById(targetId).select("_id");
    if (!comment) throw new APIError("Comment not found", 404);
    return;
  }

  throw new APIError("Invalid target type", 400);
};

const toggleLike = async (userId, targetType, targetId) => {
  await assertTargetExists(targetType, targetId);

  const existing = await Like.findOne({ userId, targetType, targetId });

  if (existing) {
    await Like.deleteOne({ _id: existing._id });
    const count = await Like.countDocuments({ targetType, targetId });
    return { liked: false, count };
  }

  await Like.create({ userId, targetType, targetId });
  const count = await Like.countDocuments({ targetType, targetId });
  return { liked: true, count };
};

const getLikesCount = async (targetType, targetId) => {
  await assertTargetExists(targetType, targetId);
  return Like.countDocuments({ targetType, targetId });
};

const isLikedByUser = async (userId, targetType, targetId) => {
  await assertTargetExists(targetType, targetId);
  const existing = await Like.exists({ userId, targetType, targetId });
  return Boolean(existing);
};

const getUserLikes = async (userId, query = {}) => {
  let { page = 1, limit = 10, targetType } = query;
  page = Number(page);
  limit = Number(limit);

  const filter = { userId };
  if (targetType) {
    filter.targetType = targetType;
  }

  const likesPromise = Like.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const totalPromise = Like.countDocuments(filter);

  const [likes, total] = await Promise.all([likesPromise, totalPromise]);

  return {
    likes,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

module.exports = {
  toggleLike,
  getLikesCount,
  isLikedByUser,
  getUserLikes,
};
