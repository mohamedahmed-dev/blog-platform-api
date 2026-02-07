const User = require("../models/users");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { promisify } = require("util");
const APIError = require("../utils/APIError");
const ImageKitService = require("./imageKit");

const signAsync = promisify(jwt.sign);

const signUp = async (data) => {
  // Check if user already exists
  const [existingEmail, existingUsername] = await Promise.all([
    User.findOne({ email: data.email }),
    User.findOne({ username: data.username }),
  ]);
  if (existingEmail) {
    throw new APIError("User with this email already exists", 400);
  }
  if (existingUsername) {
    throw new APIError("User with this username already exists", 400);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(data.password, 12);

  // Remove repeatPassword from data (validation field only)
  const { repeatPassword, ...userData } = data;

  // Create user with hashed password
  const user = await User.create({
    ...userData,
    password: hashedPassword,
  });

  return user;
};

const signIn = async ({ email, password }) => {
  // Find user by email
  const user = await User.findOne({ email });
  if (!user) {
    throw new APIError("Invalid email or password", 401);
  }

  // Compare password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new APIError("Invalid email or password", 401);
  }

  // Generate JWT token
  const token = await signAsync(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );

  // Return token and user data (without password)
  const userObject = user.toObject();
  delete userObject.password;

  return {
    token,
    user: userObject,
  };
};

const getAllUsers = async ({ page = 1, limit = 10 }) => {
  page = Number(page);
  limit = Number(limit);

  const usersPromise = User.find({}, { password: 0 })
    .skip((page - 1) * limit)
    .limit(limit);

  const totalPromise = User.countDocuments();

  const [users, total] = await Promise.all([usersPromise, totalPromise]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getUserById = (id) => User.findById(id, { password: 0 });

const updateUserById = (id, data) =>
  User.findByIdAndUpdate(id, data, { new: true });

const deleteUserById = (id) => User.findByIdAndDelete(id);

const searchUsers = async (query = {}) => {
  let { q, page = 1, limit = 10 } = query;
  page = Number(page);
  limit = Number(limit);

  const regex = new RegExp(q, "i");
  const filter = {
    $or: [{ name: regex }, { username: regex }, { email: regex }],
  };

  const usersPromise = User.find(filter, { password: 0 })
    .skip((page - 1) * limit)
    .limit(limit);

  const totalPromise = User.countDocuments(filter);

  const [users, total] = await Promise.all([usersPromise, totalPromise]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Password Reset Functions
const generateResetToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

const saveResetToken = async (userId, token) => {
  const hashedToken = hashToken(token);
  const expiresIn = 15 * 60 * 1000; // 15 minutes

  await User.findByIdAndUpdate(userId, {
    passwordResetToken: hashedToken,
    passwordResetExpires: new Date(Date.now() + expiresIn),
  });

  return token;
};

const verifyResetToken = async (token) => {
  const hashedToken = hashToken(token);

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new APIError("Invalid or expired token", 400);
  }

  return user;
};

const resetPassword = async (token, newPassword) => {
  const user = await verifyResetToken(token);

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 12);

  // Update password and clear reset token
  user.password = hashedPassword;
  user.passwordResetToken = null;
  user.passwordResetExpires = null;

  await user.save();

  return user;
};

const changePassword = async (userId, oldPassword, newPassword) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new APIError("User not found", 404);
  }

  // Compare old password
  const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
  if (!isPasswordValid) {
    throw new APIError("Incorrect current password", 401);
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 12);

  // Update password
  user.password = hashedPassword;
  await user.save();

  return user;
};

const updateProfilePicture = async (userId, file) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new APIError("User not found", 404);
  }

  if (!file) {
    throw new APIError("Profile picture is required", 400);
  }

  const uploadResult = await ImageKitService.uploadImage(
    file,
    "profile-pictures",
    `${userId}-${Date.now()}`,
  );

  user.profilePicture = uploadResult.url;
  user.profilePictureId = uploadResult.fileId;
  await user.save();

  return user;
};

const deleteProfilePicture = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new APIError("User not found", 404);
  }

  if (!user.profilePictureId) {
    throw new APIError("No profile picture to delete", 400);
  }

  await ImageKitService.deleteImage(user.profilePictureId);

  user.profilePicture = null;
  user.profilePictureId = null;
  await user.save();

  return user;
};

module.exports = {
  signUp,
  signIn,
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
  searchUsers,
  generateResetToken,
  hashToken,
  saveResetToken,
  verifyResetToken,
  resetPassword,
  changePassword,
  updateProfilePicture,
  deleteProfilePicture,
};
