const router = require("express").Router();
const controller = require("../controllers/users");
const validate = require("../middlewares/validate");
const schemas = require("../schemas");
const authenticate = require("../middlewares/authenticate");
const restrictTo = require("../middlewares/restrictTo");
const { uploadProfilePicture } = require("../middlewares/upload");

// Public routes
router.post(
  "/sign-up",
  validate(schemas.users.signUpSchema),
  controller.signUp,
);
router.post(
  "/sign-in",
  validate(schemas.users.signInSchema),
  controller.signIn,
);

// Password reset routes
router.post(
  "/forgot-password",
  validate(schemas.users.forgotPasswordSchema),
  controller.forgotPassword,
);
router.post(
  "/reset-password",
  validate(schemas.users.resetPasswordSchema),
  controller.resetPassword,
);
router.patch(
  "/change-password",
  authenticate,
  validate(schemas.users.changePasswordSchema),
  controller.changePassword,
);

// Profile picture
router.post(
  "/profile-picture",
  authenticate,
  uploadProfilePicture,
  controller.uploadProfilePicture,
);
router.delete(
  "/profile-picture",
  authenticate,
  controller.deleteProfilePicture,
);

// Protected routes (admin only)
router.get(
  "/search",
  authenticate,
  validate(schemas.users.searchUsersSchema),
  controller.searchUsers,
);
router.get(
  "/",
  authenticate,
  restrictTo(["admin"]),
  validate(schemas.users.getAllUsersSchema),
  controller.getAllUsers,
);
router.get("/:id", authenticate, restrictTo(["admin"]), controller.getUserById);
router.patch(
  "/:id",
  authenticate,
  restrictTo(["admin"]),
  validate(schemas.users.updateUserSchema),
  controller.updateUserById,
);
router.delete(
  "/:id",
  authenticate,
  restrictTo(["admin"]),
  controller.deleteUserById,
);

module.exports = router;
