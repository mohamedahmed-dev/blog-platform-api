/* eslint-disable no-console */
const baseUrl = "http://localhost:3000";
const jsonHeaders = { "Content-Type": "application/json" };

const emailAuthor = "ADD YOUR EMAIL";
const emailReplier = "ADD EMAIL OF REPLIER";
const password = "ADD PASSWORD";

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

const ensureUser = async (email, name) => {
  const signUp = await requestJson("POST", `${baseUrl}/users/sign-up`, {
    name,
    username: name.toLowerCase(),
    email,
    password,
    repeatPassword: password,
    age: 26,
  });
  if (!signUp.ok) {
    console.log(`ℹ️ Sign up skipped for ${email}:`, signUp.data?.message || signUp.data);
  } else {
    logStep(`Sign up ${email}`, signUp);
  }

  const signIn = await requestJson("POST", `${baseUrl}/users/sign-in`, {
    email,
    password,
  });
  logStep(`Sign in ${email}`, signIn);
  return signIn.data?.data?.token;
};

const run = async () => {
  const tokenAuthor = await ensureUser(emailAuthor, "Author User");
  const tokenReplier = await ensureUser(emailReplier, "Replier User");

  if (!tokenAuthor || !tokenReplier) {
    console.log("Tokens missing; cannot continue.");
    return;
  }

  // Author creates post
  const post = await requestJson(
    "POST",
    `${baseUrl}/posts`,
    {
      title: "Email Notification Test",
      content: "Testing comment and reply emails",
      author: "Author User",
      tags: ["email", "comment"],
    },
    tokenAuthor,
  );
  logStep("Create post", post);
  const postId = post.data?.data?._id;
  if (!postId) return;

  // Replier comments on author's post (comment notification email to author)
  const commentByReplier = await requestJson(
    "POST",
    `${baseUrl}/comments`,
    { content: "Comment from replier", postId },
    tokenReplier,
  );
  logStep("Replier comment", commentByReplier);

  // Author comments on own post
  const commentByAuthor = await requestJson(
    "POST",
    `${baseUrl}/comments`,
    { content: "Comment from author", postId },
    tokenAuthor,
  );
  logStep("Author comment", commentByAuthor);
  const authorCommentId = commentByAuthor.data?.data?._id;
  if (!authorCommentId) return;

  // Replier replies to author's comment (reply notification email to author)
  const reply = await requestJson(
    "POST",
    `${baseUrl}/comments`,
    {
      content: "Reply from replier",
      postId,
      parentCommentId: authorCommentId,
    },
    tokenReplier,
  );
  logStep("Replier reply", reply);

  console.log("\nCheck your inbox for comment + reply emails.");
};

run().catch((err) => {
  console.error("Comment email test failed:", err);
});
