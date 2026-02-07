const PostService = require("../services/posts");
const APIError = require("../utils/APIError");

const createPost = async (req, res) => {
  const post = await PostService.createPost(req.body, req.user.userId);
  res.status(201).json({ message: "Post created successfully", data: post });
};

const getAllPosts = async (req, res) => {
  const result = await PostService.getAllPosts(req.query, req.user.userId);
  res.json({ message: "Posts fetched successfully", ...result });
};

const getPostById = async (req, res) => {
  const post = await PostService.getPostById(req.params.id, req.user.userId);
  if (!post) throw new APIError("Post not found", 404);
  res.json({ message: "Post fetched successfully", data: post });
};

const updatePostById = async (req, res) => {
  const post = await PostService.updatePostById(
    req.params.id,
    req.body,
    req.user.userId,
  );
  if (!post) throw new APIError("Post not found", 404);
  res.json({ message: "Post updated successfully", data: post });
};

const deletePostById = async (req, res) => {
  const post = await PostService.deletePostById(req.params.id, req.user.userId);
  if (!post) throw new APIError("Post not found", 404);
  res.json({ message: "Post deleted successfully" });
};

const searchPosts = async (req, res) => {
  const { q } = req.query;
  if (!q) {
    throw new APIError("Search query is required", 400);
  }
  const result = await PostService.searchPosts(q, req.query, req.user.userId);
  res.json({ message: "Search results", ...result });
};

const getDrafts = async (req, res) => {
  const result = await PostService.getDrafts(req.user.userId, req.query);
  res.json({ message: "Draft posts fetched successfully", ...result });
};

const publishDraft = async (req, res) => {
  const post = await PostService.publishDraft(req.params.id, req.user.userId);
  if (!post) throw new APIError("Post not found", 404);
  res.json({ message: "Post published successfully", data: post });
};

const schedulePost = async (req, res) => {
  const { publishedAt } = req.body;
  const post = await PostService.schedulePost(
    req.params.id,
    publishedAt,
    req.user.userId,
  );
  if (!post) throw new APIError("Post not found", 404);
  res.json({ message: "Post scheduled successfully", data: post });
};

const incrementViews = async (req, res) => {
  const post = await PostService.incrementViews(req.params.id);
  if (!post) throw new APIError("Post not found", 404);
  res.json({ message: "View count incremented", data: { views: post.views } });
};

const uploadPostImages = async (req, res) => {
  const post = await PostService.addPostImages(
    req.params.id,
    req.files,
    req.user.userId,
  );
  if (!post) throw new APIError("Post not found", 404);
  res.status(200).json({ message: "Images uploaded successfully", data: post });
};

const deletePostImage = async (req, res) => {
  const post = await PostService.deletePostImage(
    req.params.id,
    req.params.imageId,
    req.user.userId,
  );
  if (!post) throw new APIError("Post not found", 404);
  res.status(200).json({ message: "Image deleted successfully", data: post });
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
  incrementViews,
  uploadPostImages,
  deletePostImage,
};
