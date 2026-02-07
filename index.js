const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const morgan = require("morgan");
const logger = require("./config/logger");
const rateLimiters = require("./middlewares/rateLimiter");
const usersRouter = require("./routers/users");
const postsRouter = require("./routers/posts");
const commentsRouter = require("./routers/comments");
const likesRouter = require("./routers/likes");
const followsRouter = require("./routers/follows");
const bookmarksRouter = require("./routers/bookmarks");
const notificationsRouter = require("./routers/notifications");
const v1UsersRouter = require("./routers/v1/users");
const v1PostsRouter = require("./routers/v1/posts");
const v1CommentsRouter = require("./routers/v1/comments");
const v1LikesRouter = require("./routers/v1/likes");
const v1FollowsRouter = require("./routers/v1/follows");
const v1BookmarksRouter = require("./routers/v1/bookmarks");
const v1NotificationsRouter = require("./routers/v1/notifications");
const v1DonationRouter = require("./routers/v1/donation");
const donationRouter = require("./routers/donation");
const errorHandler = require("./middlewares/errorHandler");

require("dotenv").config();

const app = express();

// Setup Morgan for request logging
const morganFormat = ":method :url :status :res[content-length] - :response-time ms";
app.use(
  morgan(morganFormat, {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  }),
);

// middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use(cors());

// Apply general rate limiter
app.use(rateLimiters.generalLimiter);

// use routers with specific rate limiters
app.use("/users/sign-up", rateLimiters.signUpLimiter);
app.use("/users/sign-in", rateLimiters.authLimiter);
app.use("/users/forgot-password", rateLimiters.passwordResetLimiter);
app.use("/users/reset-password", rateLimiters.passwordResetLimiter);

app.use("/users", usersRouter);
app.use("/posts", postsRouter);
app.use("/", commentsRouter);
app.use("/", likesRouter);
app.use("/", followsRouter);
app.use("/", bookmarksRouter);
app.use("/", notificationsRouter);
app.use("/api/v1/users", v1UsersRouter);
app.use("/api/v1/posts", v1PostsRouter);
app.use("/api/v1", v1CommentsRouter);
app.use("/api/v1", v1LikesRouter);
app.use("/api/v1", v1FollowsRouter);
app.use("/api/v1", v1BookmarksRouter);
app.use("/api/v1", v1NotificationsRouter);
app.use("/api/v1/donation", v1DonationRouter);
app.use("/donation", donationRouter);

// error handler middleware (must be last)
app.use(errorHandler);

// server setup
const PORT = Number(process.env.PORT);

app.listen(PORT, () => {
  mongoose
    .connect(`${process.env.MONGO_URI}/${process.env.DB_NAME}`)
    .then(() => {
      logger.info("✅ Connected to MongoDB");
      console.log("✅✅ connected to mongoDB");
    })
    .catch((err) => {
      logger.error("❌ Failed to connect to MongoDB", err);
      console.log("❌❌ failed to connect to mongoDB");
      console.log(err);
    });
  logger.info(`Server is running on Port: ${PORT}`);
  console.log(`✅✅ server is running on Port:${PORT}`);
});
