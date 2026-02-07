const Bookmark = require("../models/bookmarks");
const Post = require("../models/posts");
const APIError = require("../utils/APIError");

const toggleBookmark = async (userId, postId) => {
  // Verify post exists
  const post = await Post.findById(postId);
  if (!post) {
    throw new APIError("Post not found", 404);
  }

  const existing = await Bookmark.findOne({ userId, postId });

  if (existing) {
    await Bookmark.deleteOne({ _id: existing._id });
    return { bookmarked: false };
  }

  await Bookmark.create({ userId, postId });
  return { bookmarked: true };
};

const getUserBookmarks = async (userId, query = {}) => {
  let { page = 1, limit = 10 } = query;
  page = Number(page);
  limit = Number(limit);

  const bookmarksPromise = Bookmark.find({ userId })
    .populate("postId", "title content author userId createdAt")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const totalPromise = Bookmark.countDocuments({ userId });

  const [bookmarks, total] = await Promise.all([bookmarksPromise, totalPromise]);

  return {
    bookmarks: bookmarks.map((b) => b.postId),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const isBookmarked = async (userId, postId) => {
  const bookmark = await Bookmark.exists({ userId, postId });
  return Boolean(bookmark);
};

const getBookmarksCount = async (postId) => {
  return Bookmark.countDocuments({ postId });
};

module.exports = {
  toggleBookmark,
  getUserBookmarks,
  isBookmarked,
  getBookmarksCount,
};
