const nodemailer = require("nodemailer");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

// Configure transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Helper function to read and compile email templates
const getEmailTemplate = (templateName, variables = {}) => {
  const templatePath = path.join(__dirname, "../templates/emails", `${templateName}.html`);
  let html = fs.readFileSync(templatePath, "utf-8");

  // Replace template variables
  Object.keys(variables).forEach((key) => {
    const regex = new RegExp(`{{${key}}}`, "g");
    html = html.replace(regex, variables[key]);
  });

  return html;
};

// Send welcome email
const sendWelcomeEmail = async (user) => {
  try {
    const html = getEmailTemplate("welcome", {
      name: user.name,
      email: user.email,
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: user.email,
      subject: "Welcome to Our Blog Platform",
      html,
    });

    return { success: true, message: "Welcome email sent" };
  } catch (error) {
    console.error("Error sending welcome email:", error);
    throw error;
  }
};

// Send password reset email
const sendPasswordResetEmail = async (user, resetToken) => {
  try {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

    const html = getEmailTemplate("passwordReset", {
      name: user.name,
      resetUrl,
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: user.email,
      subject: "Password Reset Request",
      html,
    });

    return { success: true, message: "Password reset email sent" };
  } catch (error) {
    console.error("Error sending password reset email:", error);
    throw error;
  }
};

// Send password reset confirmation email
const sendPasswordResetConfirmation = async (user) => {
  try {
    const html = getEmailTemplate("passwordResetConfirmation", {
      name: user.name,
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: user.email,
      subject: "Password Reset Successful",
      html,
    });

    return { success: true, message: "Password reset confirmation email sent" };
  } catch (error) {
    console.error("Error sending password reset confirmation:", error);
    throw error;
  }
};

// Send comment notification
const sendCommentNotification = async (postAuthor, commenter, post, comment) => {
  try {
    const html = getEmailTemplate("commentNotification", {
      postAuthorName: postAuthor.name,
      commenterName: commenter.name,
      postTitle: post.title,
      commentContent: comment.content,
      postUrl: `${process.env.FRONTEND_URL}/posts/${post._id}`,
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: postAuthor.email,
      subject: `New comment on "${post.title}"`,
      html,
    });

    return { success: true, message: "Comment notification sent" };
  } catch (error) {
    console.error("Error sending comment notification:", error);
    throw error;
  }
};

// Send reply notification
const sendReplyNotification = async (commentAuthor, replier, comment, reply) => {
  try {
    const html = getEmailTemplate("replyNotification", {
      commentAuthorName: commentAuthor.name,
      replierName: replier.name,
      commentContent: comment.content,
      replyContent: reply.content,
      postUrl: `${process.env.FRONTEND_URL}/posts/${comment.postId}`,
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: commentAuthor.email,
      subject: `New reply to your comment`,
      html,
    });

    return { success: true, message: "Reply notification sent" };
  } catch (error) {
    console.error("Error sending reply notification:", error);
    throw error;
  }
};

module.exports = {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendPasswordResetConfirmation,
  sendCommentNotification,
  sendReplyNotification,
};
