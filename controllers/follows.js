const FollowService = require("../services/follows");
const APIError = require("../utils/APIError");

const followUser = async (req, res) => {
  const { userId } = req.params;
  const follow = await FollowService.followUser(req.user.userId, userId);

  res.status(201).json({
    message: "User followed successfully",
    data: follow,
  });
};

const unfollowUser = async (req, res) => {
  const { userId } = req.params;
  await FollowService.unfollowUser(req.user.userId, userId);

  res.json({ message: "User unfollowed successfully" });
};

const getFollowers = async (req, res) => {
  const { userId } = req.params;
  const result = await FollowService.getFollowers(userId, req.query);

  res.json({
    message: "Followers fetched successfully",
    ...result,
  });
};

const getFollowing = async (req, res) => {
  const { userId } = req.params;
  const result = await FollowService.getFollowing(userId, req.query);

  res.json({
    message: "Following fetched successfully",
    ...result,
  });
};

module.exports = {
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
};
