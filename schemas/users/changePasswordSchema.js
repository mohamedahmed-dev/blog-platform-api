const Joi = require("joi");

module.exports = {
  body: Joi.object({
    currentPassword: Joi.string()
      .required()
      .messages({
        "any.required": "Current password is required",
      }),
    password: Joi.string()
      .min(8)
      .required()
      .messages({
        "string.min": "New password must be at least 8 characters",
        "any.required": "New password is required",
      }),
    repeatPassword: Joi.string()
      .valid(Joi.ref("password"))
      .required()
      .messages({
        "any.only": "Passwords do not match",
        "any.required": "Password confirmation is required",
      }),
  }),
};
