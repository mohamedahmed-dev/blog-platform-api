const UserService = require("../services/users");
const EmailService = require("../services/email");
const APIError = require("../utils/APIError");

const signUp = async (req, res) => {
  const user = await UserService.signUp(req.body);
  
  // Send welcome email (non-blocking)
  try {
    await EmailService.sendWelcomeEmail(user);
  } catch (error) {
    console.error("Failed to send welcome email:", error);
  }
  
  res.status(201).json({ message: "User registered successfully", data: user });
};

const signIn = async (req, res) => {
  const result = await UserService.signIn(req.body);
  res.status(200).json({ message: "Signed in successfully", data: result });
};

const getAllUsers = async (req, res) => {
  const result = await UserService.getAllUsers(req.query);
  res.json({ message: "Users fetched successfully", ...result });
};

const searchUsers = async (req, res) => {
  const result = await UserService.searchUsers(req.query);
  res.json({ message: "Users search results", ...result });
};

const getUserById = async (req, res) => {
  const user = await UserService.getUserById(req.params.id);
  if (!user) throw new APIError("User not found", 404);
  res.json({ message: "User fetched successfully", data: user });
};

const updateUserById = async (req, res) => {
  const user = await UserService.updateUserById(req.params.id, req.body);
  if (!user) throw new APIError("User not found", 404);
  res.json({ message: "User updated successfully", data: user });
};

const deleteUserById = async (req, res) => {
  const user = await UserService.deleteUserById(req.params.id);
  if (!user) throw new APIError("User not found", 404);
  res.json({ message: "User deleted successfully" });
};

const forgotPassword = async (req, res) => {
  const { email } = req.body;

  const user = await UserService.getUserById((await UserService.getAllUsers({ limit: 1000 })).users.find((u) => u.email === email)?._id);
  
  // Check if user exists in a different way
  const User = require("../models/users");
  const foundUser = await User.findOne({ email });
  
  if (!foundUser) {
    throw new APIError("User with this email not found", 404);
  }

  // Generate and save reset token
  const resetToken = UserService.generateResetToken();
  await UserService.saveResetToken(foundUser._id, resetToken);

  // Send password reset email (non-blocking)
  try {
    await EmailService.sendPasswordResetEmail(foundUser, resetToken);
  } catch (error) {
    console.error("Failed to send password reset email:", error);
  }

  res.status(200).json({
    message: "Password reset link has been sent to your email",
    data: { token: resetToken }, // For testing purposes only - remove in production
  });
};

const resetPassword = async (req, res) => {
  const { token, password } = req.body;

  const user = await UserService.resetPassword(token, password);

  // Send password reset confirmation email (non-blocking)
  try {
    await EmailService.sendPasswordResetConfirmation(user);
  } catch (error) {
    console.error("Failed to send password reset confirmation:", error);
  }

  res.status(200).json({
    message: "Password has been reset successfully",
    data: { user },
  });
};

const changePassword = async (req, res) => {
  const { currentPassword, password } = req.body;

  const user = await UserService.changePassword(
    req.user.userId,
    currentPassword,
    password,
  );

  res.status(200).json({
    message: "Password has been changed successfully",
    data: { user },
  });
};

const uploadProfilePicture = async (req, res) => {
  const user = await UserService.updateProfilePicture(
    req.user.userId,
    req.file,
  );

  res.status(200).json({
    message: "Profile picture updated successfully",
    data: { user },
  });
};

const deleteProfilePicture = async (req, res) => {
  const user = await UserService.deleteProfilePicture(req.user.userId);

  res.status(200).json({
    message: "Profile picture deleted successfully",
    data: { user },
  });
};

module.exports = {
  signUp,
  signIn,
  getAllUsers,
  searchUsers,
  getUserById,
  updateUserById,
  deleteUserById,
  forgotPassword,
  resetPassword,
  changePassword,
  uploadProfilePicture,
  deleteProfilePicture,
};
