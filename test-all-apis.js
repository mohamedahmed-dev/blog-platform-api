/* eslint-disable no-console */
const baseUrl = "http://localhost:3000";

const jsonHeaders = { "Content-Type": "application/json" };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const safeJson = async (res) => {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
};

const requestJson = async (method, url, body, token) => {
  const headers = { ...jsonHeaders };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await safeJson(res);
  return { ok: res.ok, status: res.status, data };
};

const requestForm = async (method, url, form, token) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, {
    method,
    headers,
    body: form,
  });
  const data = await safeJson(res);
  return { ok: res.ok, status: res.status, data };
};

const logStep = (title, result) => {
  const status = result.ok ? "✅" : "❌";
  console.log(`${status} ${title} (${result.status})`);
  if (!result.ok) {
    console.log(result.data);
  }
};

const run = async () => {
  const stamp = Date.now();
  const email1 = `tester1_${stamp}@example.com`;
  const email2 = `tester2_${stamp}@example.com`;
  const password1 = "SecurePass123";
  const password2 = "SecurePass123";

  // Sign up user 1
  const signUp1 = await requestJson(
    "POST",
    `${baseUrl}/users/sign-up`,
    {
      name: "testerOne",
      username: `testerone${stamp}`,
      email: email1,
      password: password1,
      repeatPassword: password1,
      age: 25,
    },
  );
  logStep("Sign up user1", signUp1);

  // Sign in user 1
  const signIn1 = await requestJson(
    "POST",
    `${baseUrl}/users/sign-in`,
    { email: email1, password: password1 },
  );
  logStep("Sign in user1", signIn1);
  const token1 = signIn1.data?.data?.token;
  const user1 = signIn1.data?.data?.user;

  // Sign up user 2
  const signUp2 = await requestJson(
    "POST",
    `${baseUrl}/users/sign-up`,
    {
      name: "testerTwo",
      username: `testertwo${stamp}`,
      email: email2,
      password: password2,
      repeatPassword: password2,
      age: 26,
    },
  );
  logStep("Sign up user2", signUp2);

  // Sign in user 2
  const signIn2 = await requestJson(
    "POST",
    `${baseUrl}/users/sign-in`,
    { email: email2, password: password2 },
  );
  logStep("Sign in user2", signIn2);
  const user2 = signIn2.data?.data?.user;

  // Create post
  const createPost = await requestJson(
    "POST",
    `${baseUrl}/posts`,
    {
      title: "Test Post",
      content: "This is a test post",
      author: "testerOne",
      tags: ["test", "node"],
    },
    token1,
  );
  logStep("Create post", createPost);
  const postId = createPost.data?.data?._id;

  // Get posts
  const getPosts = await requestJson(
    "GET",
    `${baseUrl}/posts`,
    undefined,
    token1,
  );
  logStep("Get posts", getPosts);

  // Get post by id
  const getPostById = await requestJson(
    "GET",
    `${baseUrl}/posts/${postId}`,
    undefined,
    token1,
  );
  logStep("Get post by id", getPostById);

  // Update post
  const updatePost = await requestJson(
    "PATCH",
    `${baseUrl}/posts/${postId}`,
    { title: "Updated Title", content: "Updated content" },
    token1,
  );
  logStep("Update post", updatePost);

  // Increment views
  const viewPost = await requestJson(
    "POST",
    `${baseUrl}/posts/${postId}/view`,
  );
  logStep("View post", viewPost);

  // Search posts
  const searchPosts = await requestJson(
    "GET",
    `${baseUrl}/posts/search?q=test`,
    undefined,
    token1,
  );
  logStep("Search posts", searchPosts);

  // Create comment
  const createComment = await requestJson(
    "POST",
    `${baseUrl}/comments`,
    { content: "Nice post", postId },
    token1,
  );
  logStep("Create comment", createComment);
  const commentId = createComment.data?.data?._id;

  // Reply comment
  const replyComment = await requestJson(
    "POST",
    `${baseUrl}/comments`,
    { content: "Reply", postId, parentCommentId: commentId },
    token1,
  );
  logStep("Reply comment", replyComment);

  // Get comments by post
  const getCommentsByPost = await requestJson(
    "GET",
    `${baseUrl}/posts/${postId}/comments`,
    undefined,
    token1,
  );
  logStep("Get comments by post", getCommentsByPost);

  // Like post
  const likePost = await requestJson(
    "POST",
    `${baseUrl}/likes`,
    { targetType: "Post", targetId: postId },
    token1,
  );
  logStep("Like post", likePost);

  // Likes count
  const likesCount = await requestJson(
    "GET",
    `${baseUrl}/likes/count?targetType=Post&targetId=${postId}`,
  );
  logStep("Likes count", likesCount);

  // Likes check
  const likesCheck = await requestJson(
    "GET",
    `${baseUrl}/likes/check?targetType=Post&targetId=${postId}`,
    undefined,
    token1,
  );
  logStep("Likes check", likesCheck);

  // User likes
  const userLikes = await requestJson(
    "GET",
    `${baseUrl}/users/${user1?._id}/likes`,
    undefined,
    token1,
  );
  logStep("User likes", userLikes);

  // Bookmark post
  const bookmarkPost = await requestJson(
    "POST",
    `${baseUrl}/posts/${postId}/bookmark`,
    undefined,
    token1,
  );
  logStep("Bookmark post", bookmarkPost);

  // Get bookmarks
  const getBookmarks = await requestJson(
    "GET",
    `${baseUrl}/bookmarks`,
    undefined,
    token1,
  );
  logStep("Get bookmarks", getBookmarks);

  // Remove bookmark
  const removeBookmark = await requestJson(
    "DELETE",
    `${baseUrl}/posts/${postId}/bookmark`,
    undefined,
    token1,
  );
  logStep("Remove bookmark", removeBookmark);

  // Follow user2
  const followUser = await requestJson(
    "POST",
    `${baseUrl}/users/${user2?._id}/follow`,
    undefined,
    token1,
  );
  logStep("Follow user", followUser);

  // Get followers
  const getFollowers = await requestJson(
    "GET",
    `${baseUrl}/users/${user2?._id}/followers`,
  );
  logStep("Get followers", getFollowers);

  // Get following
  const getFollowing = await requestJson(
    "GET",
    `${baseUrl}/users/${user1?._id}/following`,
  );
  logStep("Get following", getFollowing);

  // Notifications
  const notifications = await requestJson(
    "GET",
    `${baseUrl}/notifications`,
    undefined,
    token1,
  );
  logStep("Get notifications", notifications);

  // Unread count
  const unreadCount = await requestJson(
    "GET",
    `${baseUrl}/notifications/unread-count`,
    undefined,
    token1,
  );
  logStep("Unread notifications", unreadCount);

  // Mark all as read
  const markAll = await requestJson(
    "PATCH",
    `${baseUrl}/notifications/read-all`,
    undefined,
    token1,
  );
  logStep("Mark all notifications read", markAll);

  // If any notification exists, mark first read and delete
  const firstNotificationId =
    notifications.data?.data?.notifications?.[0]?._id ||
    notifications.data?.data?.[0]?._id;
  if (firstNotificationId) {
    const markOne = await requestJson(
      "PATCH",
      `${baseUrl}/notifications/${firstNotificationId}/read`,
      undefined,
      token1,
    );
    logStep("Mark notification read", markOne);

    const deleteNotification = await requestJson(
      "DELETE",
      `${baseUrl}/notifications/${firstNotificationId}`,
      undefined,
      token1,
    );
    logStep("Delete notification", deleteNotification);
  }

  // Draft post
  const draftPost = await requestJson(
    "POST",
    `${baseUrl}/posts`,
    {
      title: "Draft Post",
      content: "Draft content",
      author: "testerOne",
      status: "draft",
    },
    token1,
  );
  logStep("Create draft post", draftPost);
  const draftId = draftPost.data?.data?._id;

  // Publish draft
  const publishDraft = await requestJson(
    "POST",
    `${baseUrl}/posts/${draftId}/publish`,
    undefined,
    token1,
  );
  logStep("Publish draft", publishDraft);

  // Schedule post
  const scheduledPost = await requestJson(
    "POST",
    `${baseUrl}/posts/${postId}/schedule`,
    { publishedAt: new Date(Date.now() + 60 * 60 * 1000).toISOString() },
    token1,
  );
  logStep("Schedule post", scheduledPost);

  // Change password
  const changePassword = await requestJson(
    "PATCH",
    `${baseUrl}/users/change-password`,
    { currentPassword: password1, password: "NewPass123", repeatPassword: "NewPass123" },
    token1,
  );
  logStep("Change password", changePassword);

  // Forgot password (may send email)
  const forgotPassword = await requestJson(
    "POST",
    `${baseUrl}/users/forgot-password`,
    { email: email1 },
  );
  logStep("Forgot password", forgotPassword);
  const resetToken = forgotPassword.data?.data?.token;

  if (resetToken) {
    const resetPassword = await requestJson(
      "POST",
      `${baseUrl}/users/reset-password`,
      { token: resetToken, password: "ResetPass123", repeatPassword: "ResetPass123" },
    );
    logStep("Reset password", resetPassword);
  }

  // Upload profile picture (requires ImageKit keys)
  const profileForm = new FormData();
  const tinyPngBase64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO8C0KsAAAAASUVORK5CYII=";
  const pngBlob = new Blob([Buffer.from(tinyPngBase64, "base64")], {
    type: "image/png",
  });
  profileForm.append("profilePicture", pngBlob, "profile.png");
  const uploadProfile = await requestForm(
    "POST",
    `${baseUrl}/users/profile-picture`,
    profileForm,
    token1,
  );
  logStep("Upload profile picture", uploadProfile);

  // Upload post images
  const postImagesForm = new FormData();
  postImagesForm.append("images", pngBlob, "post.png");
  const uploadPostImages = await requestForm(
    "POST",
    `${baseUrl}/posts/${postId}/images`,
    postImagesForm,
    token1,
  );
  logStep("Upload post images", uploadPostImages);
  const imageId = uploadPostImages.data?.data?.imageFileIds?.[0];

  if (imageId) {
    const deletePostImage = await requestJson(
      "DELETE",
      `${baseUrl}/posts/${postId}/images/${imageId}`,
      undefined,
      token1,
    );
    logStep("Delete post image", deletePostImage);
  }

  // Delete profile picture
  const deleteProfile = await requestJson(
    "DELETE",
    `${baseUrl}/users/profile-picture`,
    undefined,
    token1,
  );
  logStep("Delete profile picture", deleteProfile);

  console.log("\nDone.");
};

run().catch((err) => {
  console.error("Test run failed:", err);
});
