const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    author: { type: String, required: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tags: { type: [String], default: [] },
    published: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["draft", "published", "scheduled"],
      default: "draft",
    },
    publishedAt: { type: Date, default: null },
    images: { type: [String], default: [] },
    imageFileIds: { type: [String], default: [] },
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } },
);

// Add indexes for performance
postSchema.index({ userId: 1 });
postSchema.index({ status: 1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ title: "text", content: "text" });

postSchema.virtual("likesCount", {
  ref: "Like",
  localField: "_id",
  foreignField: "targetId",
  count: true,
  match: { targetType: "Post" },
});

module.exports = mongoose.model("Post", postSchema);
