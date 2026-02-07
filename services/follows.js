const Follow = require("../models/follows");
const User = require("../models/users");
const APIError = require("../utils/APIError");

const followUser = async (followerId, followingId) => {
  // Verify both users exist
  const follower = await User.findById(followerId);
  const following = await User.findById(followingId);

  if (!follower || !following) {
    throw new APIError("User not found", 404);
  }

  if (followerId.toString() === followingId.toString()) {
    throw new APIError("You cannot follow yourself", 400);
  }

  // Check if already following
  const existing = await Follow.findOne({ followerId, followingId });
  if (existing) {
    throw new APIError("You are already following this user", 400);
  }

  const follow = await Follow.create({ followerId, followingId });
  return follow;
};

const unfollowUser = async (followerId, followingId) => {
  const follow = await Follow.findOneAndDelete({ followerId, followingId });

  if (!follow) {
    throw new APIError("You are not following this user", 400);
  }

  return follow;
};

const getFollowers = async (userId, query = {}) => {
  let { page = 1, limit = 10 } = query;
  page = Number(page);
  limit = Number(limit);

  const followersPromise = Follow.find({ followingId: userId })
    .populate("followerId", "name email profilePicture")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const totalPromise = Follow.countDocuments({ followingId: userId });

  const [followers, total] = await Promise.all([followersPromise, totalPromise]);

  return {
    followers: followers.map((f) => f.followerId),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getFollowing = async (userId, query = {}) => {
  let { page = 1, limit = 10 } = query;
  page = Number(page);
  limit = Number(limit);

  const followingPromise = Follow.find({ followerId: userId })
    .populate("followingId", "name email profilePicture")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const totalPromise = Follow.countDocuments({ followerId: userId });

  const [following, total] = await Promise.all([followingPromise, totalPromise]);

  return {
    following: following.map((f) => f.followingId),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getFollowersCount = async (userId) => {
  return Follow.countDocuments({ followingId: userId });
};

const getFollowingCount = async (userId) => {
  return Follow.countDocuments({ followerId: userId });
};

const isFollowing = async (followerId, followingId) => {
  const follow = await Follow.exists({ followerId, followingId });
  return Boolean(follow);
};

module.exports = {
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  getFollowersCount,
  getFollowingCount,
  isFollowing,
};
