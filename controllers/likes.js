const LikeService = require("../services/likes");

const toggleLike = async (req, res) => {
  const { targetType, targetId } = req.body;
  const result = await LikeService.toggleLike(req.user.userId, targetType, targetId);

  res.status(200).json({
    message: result.liked ? "Liked" : "Unliked",
    data: result,
  });
};

const getLikesCount = async (req, res) => {
  const { targetType, targetId } = req.query;
  const count = await LikeService.getLikesCount(targetType, targetId);
  res.json({ message: "Likes count fetched", data: { count } });
};

const checkIfLiked = async (req, res) => {
  const { targetType, targetId } = req.query;
  const liked = await LikeService.isLikedByUser(req.user.userId, targetType, targetId);
  res.json({ message: "Like status fetched", data: { liked } });
};

const getUserLikes = async (req, res) => {
  const { userId } = req.params;
  const result = await LikeService.getUserLikes(userId, req.query);
  res.json({ message: "User likes fetched", ...result });
};

module.exports = {
  toggleLike,
  getLikesCount,
  checkIfLiked,
  getUserLikes,
};
