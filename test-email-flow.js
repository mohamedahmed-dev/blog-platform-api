/* eslint-disable no-console */
const baseUrl = "http://localhost:3000";
const email = "ADD YOUR EMAIL";
const password = "ADD PASSWORD";

const jsonHeaders = { "Content-Type": "application/json" };

const safeJson = async (res) => {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
};

const requestJson = async (method, url, body) => {
  const res = await fetch(url, {
    method,
    headers: jsonHeaders,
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
  // Sign up
  const signUp = await requestJson("POST", `${baseUrl}/users/sign-up`, {
    name: "Test User",
    username: "testuser",
    email,
    password,
    repeatPassword: password,
    age: 26,
  });
  logStep("Sign up", signUp);

  // Sign in
  const signIn = await requestJson("POST", `${baseUrl}/users/sign-in`, {
    email,
    password,
  });
  logStep("Sign in", signIn);

  // Forgot password
  const forgot = await requestJson("POST", `${baseUrl}/users/forgot-password`, {
    email,
  });
  logStep("Forgot password", forgot);

  const token = forgot.data?.data?.token;
  if (!token) {
    console.log("No reset token returned; cannot reset password.");
    return;
  }

  // Reset password
  const newPassword = "pass1234";
  const reset = await requestJson("POST", `${baseUrl}/users/reset-password`, {
    token,
    password: newPassword,
    repeatPassword: newPassword,
  });
  logStep("Reset password", reset);
};

run().catch((err) => {
  console.error("Email flow test failed:", err);
});
