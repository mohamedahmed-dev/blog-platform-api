const express = require("express");
const postsController = require("../controllers/posts");
const schemas = require("../schemas");
const validate = require("../middlewares/validate");
const authenticate = require("../middlewares/authenticate");
const { uploadPostImages } = require("../middlewares/upload");

const router = express.Router();

// create post
router.post(
  "/",
  authenticate,
  validate(schemas.posts.createPostSchema),
  postsController.createPost,
);

// get all posts
router.get(
  "/",
  authenticate,
  validate(schemas.posts.getAllPostsSchema),
  postsController.getAllPosts,
);

// search posts
router.get(
  "/search",
  authenticate,
  validate(schemas.posts.searchPostSchema),
  postsController.searchPosts,
);

// get draft posts
router.get(
  "/drafts",
  authenticate,
  validate(schemas.posts.paginationSchema),
  postsController.getDrafts,
);

// get post by id
router.get("/:id", authenticate, postsController.getPostById);

// increment views
router.post(
  "/:id/view",
  postsController.incrementViews,
);

// Upload post images
router.post(
  "/:id/images",
  authenticate,
  uploadPostImages,
  postsController.uploadPostImages,
);

// Delete post image
router.delete(
  "/:id/images/:imageId",
  authenticate,
  postsController.deletePostImage,
);

// publish draft
router.post(
  "/:id/publish",
  authenticate,
  postsController.publishDraft,
);

// schedule post
router.post(
  "/:id/schedule",
  authenticate,
  validate(schemas.posts.schedulePostSchema),
  postsController.schedulePost,
);

// update post by id
router.patch(
  "/:id",
  authenticate,
  validate(schemas.posts.updatePostSchema),
  postsController.updatePostById,
);

// delete post by id
router.delete("/:id", authenticate, postsController.deletePostById);

module.exports = router;
