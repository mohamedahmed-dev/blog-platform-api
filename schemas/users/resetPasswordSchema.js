const Joi = require("joi");

module.exports = {
  body: Joi.object({
    token: Joi.string()
      .required()
      .messages({
        "any.required": "Reset token is required",
      }),
    password: Joi.string()
      .min(8)
      .required()
      .messages({
        "string.min": "Password must be at least 8 characters",
        "any.required": "Password is required",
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
