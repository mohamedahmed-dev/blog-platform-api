const BookmarkService = require("../services/bookmarks");
const APIError = require("../utils/APIError");

const toggleBookmark = async (req, res) => {
  const { postId } = req.params;
  const result = await BookmarkService.toggleBookmark(req.user.userId, postId);

  res.status(200).json({
    message: result.bookmarked ? "Post bookmarked" : "Bookmark removed",
    data: result,
  });
};

const getUserBookmarks = async (req, res) => {
  const result = await BookmarkService.getUserBookmarks(
    req.user.userId,
    req.query,
  );

  res.json({
    message: "Bookmarks fetched successfully",
    ...result,
  });
};

module.exports = {
  toggleBookmark,
  getUserBookmarks,
};
