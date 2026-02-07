/* eslint-disable no-console */
const baseUrl = "http://localhost:3000";
const jsonHeaders = { "Content-Type": "application/json" };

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

const logStep = (title, result) => {
  const status = result.ok ? "✅" : "❌";
  console.log(`${status} ${title} (${result.status})`);
  if (!result.ok) console.log(result.data);
};

const run = async () => {
  const stamp = Date.now();
  const email1 = `commenter1_${stamp}@example.com`;
  const email2 = `commenter2_${stamp}@example.com`;
  const password = "SecurePass123";

  // Sign up + sign in user1
  logStep(
    "Sign up user1",
    await requestJson("POST", `${baseUrl}/users/sign-up`, {
      name: "commenter1",
      username: `commenter1${stamp}`,
      email: email1,
      password,
      repeatPassword: password,
      age: 25,
    }),
  );
  const signIn1 = await requestJson("POST", `${baseUrl}/users/sign-in`, {
    email: email1,
    password,
  });
  logStep("Sign in user1", signIn1);
  const token1 = signIn1.data?.data?.token;

  // Sign up + sign in user2
  logStep(
    "Sign up user2",
    await requestJson("POST", `${baseUrl}/users/sign-up`, {
      name: "commenter2",
      username: `commenter2${stamp}`,
      email: email2,
      password,
      repeatPassword: password,
      age: 26,
    }),
  );
  const signIn2 = await requestJson("POST", `${baseUrl}/users/sign-in`, {
    email: email2,
    password,
  });
  logStep("Sign in user2", signIn2);
  const token2 = signIn2.data?.data?.token;

  // Create post by user1
  const createPost = await requestJson(
    "POST",
    `${baseUrl}/posts`,
    {
      title: "Comment Reply Test",
      content: "Testing nested replies",
      author: "commenter1",
      tags: ["comments", "reply"],
    },
    token1,
  );
  logStep("Create post", createPost);
  const postId = createPost.data?.data?._id;

  // User2 comments on post
  const comment = await requestJson(
    "POST",
    `${baseUrl}/comments`,
    { content: "First comment", postId },
    token2,
  );
  logStep("Create comment", comment);
  const commentId = comment.data?.data?._id;

  // User1 replies to comment
  const reply1 = await requestJson(
    "POST",
    `${baseUrl}/comments`,
    { content: "Reply from author", postId, parentCommentId: commentId },
    token1,
  );
  logStep("Reply to comment", reply1);
  const replyId = reply1.data?.data?._id;

  // User2 replies to reply
  const reply2 = await requestJson(
    "POST",
    `${baseUrl}/comments`,
    { content: "Nested reply", postId, parentCommentId: replyId },
    token2,
  );
  logStep("Reply to reply", reply2);

  // Get comments by post
  const getByPost = await requestJson(
    "GET",
    `${baseUrl}/posts/${postId}/comments`,
    undefined,
    token1,
  );
  logStep("Get comments by post", getByPost);

  console.log("\nDone.");
};

run().catch((err) => {
  console.error("Comment reply test failed:", err);
});
