const mongoose = require("mongoose");
const Post = require("../models/posts");
const Like = require("../models/likes");
const APIError = require("../utils/APIError");
const ImageKitService = require("./imageKit");
const sanitizeHtml = require("sanitize-html");

const attachLikesCounts = async (posts) => {
  const postArray = Array.isArray(posts) ? posts : [posts];
  const ids = postArray
    .filter(Boolean)
    .map((p) => (p._id ? p._id : p).toString());

  if (ids.length === 0) return posts;

  const counts = await Like.aggregate([
    {
      $match: {
        targetType: "Post",
        targetId: { $in: ids.map((id) => new mongoose.Types.ObjectId(id)) },
      },
    },
    { $group: { _id: "$targetId", count: { $sum: 1 } } },
  ]);

  const countMap = counts.reduce((acc, doc) => {
    acc[doc._id.toString()] = doc.count;
    return acc;
  }, {});

  return Array.isArray(posts)
    ? postArray.map((p) => {
        if (!p) return p;
        const obj = p.toObject ? p.toObject() : p;
        obj.likesCount = countMap[obj._id.toString()] || 0;
        return obj;
      })
    : (() => {
        const obj = posts.toObject ? posts.toObject() : posts;
        obj.likesCount = countMap[obj._id.toString()] || 0;
        return obj;
      })();
};

const createPost = async (data, userId) => {
  // Sanitize content if present
  if (data.content) {
    data.content = sanitizeHtml(data.content, {
      allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2']),
      allowedAttributes: {
        ...sanitizeHtml.defaults.allowedAttributes,
        img: ['src', 'alt', 'title', 'width', 'height']
      }
    });
  }
  const post = await Post.create({ ...data, userId });
  return attachLikesCounts(post);
};

const getAllPosts = async ({ page = 1, limit = 10 }, userId) => {
  page = Number(page);
  limit = Number(limit);

  const postsPromise = Post.find()
    .populate("userId", "name email")
    .skip((page - 1) * limit)
    .limit(limit);

  const totalPromise = Post.countDocuments();

  const [postsRaw, total] = await Promise.all([postsPromise, totalPromise]);

  const posts = await attachLikesCounts(postsRaw);

  // Add isOwner flag to each post
  const postsWithOwnership = posts.map((post) => {
    const postObj = post;
    postObj.isOwner = postObj.userId._id.toString() === userId.toString();
    return postObj;
  });

  return {
    posts: postsWithOwnership,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getPostById = async (id, userId) => {
  const postRaw = await Post.findById(id).populate("userId", "name email");

  if (!postRaw) {
    return null;
  }

  const postObj = await attachLikesCounts(postRaw);
  postObj.isOwner = postObj.userId._id.toString() === userId.toString();

  return postObj;
};

const updatePostById = async (id, data, userId) => {
  const post = await Post.findById(id);

  if (!post) {
    return null;
  }

  // Check if user is the author
  if (post.userId.toString() !== userId.toString()) {
    throw new APIError("You can only update your own posts", 403);
  }

  // Sanitize content if present
  if (data.content) {
    data.content = sanitizeHtml(data.content, {
      allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2']),
      allowedAttributes: {
        ...sanitizeHtml.defaults.allowedAttributes,
        img: ['src', 'alt', 'title', 'width', 'height']
      }
    });
  }

  const updatedPost = await Post.findByIdAndUpdate(id, data, { new: true }).populate(
    "userId",
    "name email",
  );

  return attachLikesCounts(updatedPost);
};

const deletePostById = async (id, userId) => {
  const post = await Post.findById(id);

  if (!post) {
    return null;
  }

  // Check if user is the author
  if (post.userId.toString() !== userId.toString()) {
    throw new APIError("You can only delete your own posts", 403);
  }

  const deletedPost = await Post.findByIdAndDelete(id);
  return deletedPost;
};

// Search Posts
const searchPosts = async (query, { page = 1, limit = 10 }, userId) => {
  page = Number(page);
  limit = Number(limit);

  const postsPromise = Post.find(
    { $text: { $search: query } },
    { score: { $meta: "textScore" } },
  )
    .sort({ score: { $meta: "textScore" } })
    .populate("userId", "name email")
    .skip((page - 1) * limit)
    .limit(limit);

  const totalPromise = Post.countDocuments({ $text: { $search: query } });

  const [postsRaw, total] = await Promise.all([postsPromise, totalPromise]);

  const posts = await attachLikesCounts(postsRaw);

  const postsWithOwnership = posts.map((post) => {
    const postObj = post;
    postObj.isOwner = postObj.userId._id.toString() === userId.toString();
    return postObj;
  });

  return {
    posts: postsWithOwnership,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get Draft Posts
const getDrafts = async (userId, { page = 1, limit = 10 }) => {
  page = Number(page);
  limit = Number(limit);

  const postsPromise = Post.find({ userId, status: "draft" })
    .populate("userId", "name email")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const totalPromise = Post.countDocuments({ userId, status: "draft" });

  const [postsRaw, total] = await Promise.all([postsPromise, totalPromise]);

  const posts = await attachLikesCounts(postsRaw);

  return {
    posts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Publish Draft
const publishDraft = async (id, userId) => {
  const post = await Post.findById(id);

  if (!post) {
    return null;
  }

  if (post.userId.toString() !== userId.toString()) {
    throw new APIError("You can only publish your own posts", 403);
  }

  if (post.status !== "draft") {
    throw new APIError("Only draft posts can be published", 400);
  }

  post.status = "published";
  post.publishedAt = new Date();
  await post.save();

  return attachLikesCounts(post);
};

// Schedule Post
const schedulePost = async (id, publishedAt, userId) => {
  const post = await Post.findById(id);

  if (!post) {
    return null;
  }

  if (post.userId.toString() !== userId.toString()) {
    throw new APIError("You can only schedule your own posts", 403);
  }

  const scheduledDate = new Date(publishedAt);
  if (scheduledDate <= new Date()) {
    throw new APIError("Scheduled date must be in the future", 400);
  }

  post.status = "scheduled";
  post.publishedAt = scheduledDate;
  await post.save();

  return attachLikesCounts(post);
};

const addPostImages = async (id, files, userId) => {
  const post = await Post.findById(id);

  if (!post) {
    return null;
  }

  if (post.userId.toString() !== userId.toString()) {
    throw new APIError("You can only update your own posts", 403);
  }

  if (!files || files.length === 0) {
    throw new APIError("At least one image is required", 400);
  }

  const uploads = await Promise.all(
    files.map((file) =>
      ImageKitService.uploadImage(
        file,
        `post-images/${id}`,
        `${id}-${Date.now()}-${file.originalname}`,
      ),
    ),
  );

  uploads.forEach((upload) => {
    post.images.push(upload.url);
    post.imageFileIds.push(upload.fileId);
  });

  await post.save();
  return attachLikesCounts(post);
};

const deletePostImage = async (id, imageId, userId) => {
  const post = await Post.findById(id);

  if (!post) {
    return null;
  }

  if (post.userId.toString() !== userId.toString()) {
    throw new APIError("You can only update your own posts", 403);
  }

  const index = post.imageFileIds.findIndex((fileId) => fileId === imageId);
  if (index === -1) {
    throw new APIError("Image not found on this post", 404);
  }

  await ImageKitService.deleteImage(imageId);

  post.imageFileIds.splice(index, 1);
  post.images.splice(index, 1);
  await post.save();

  return attachLikesCounts(post);
};

// Increment Views
const incrementViews = async (id) => {
  const post = await Post.findByIdAndUpdate(
    id,
    { $inc: { views: 1 } },
    { new: true },
  );

  return post;
};

module.exports = {
  createPost,
  getAllPosts,
  getPostById,
  updatePostById,
  deletePostById,
  searchPosts,
  getDrafts,
  publishDraft,
  schedulePost,
  addPostImages,
  deletePostImage,
  incrementViews,
};
