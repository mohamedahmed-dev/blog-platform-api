const Joi = require("joi");

const signUpSchema = {
  body: Joi.object({
    name: Joi.string()
      .pattern(/^[a-zA-Z0-9 ]+$/)
      .min(3)
      .max(30)
      .required()
      .messages({
        "string.pattern.base": "Name must only contain alpha-numeric characters and spaces",
      }),
    username: Joi.string().alphanum().min(3).max(30).required(),
    email: Joi.string()
      .email()
      .required()
      .messages({
        "string.email": "Please provide a valid email address",
      }),
    password: Joi.string().min(8).max(30).required(),
    repeatPassword: Joi.any()
      .valid(Joi.ref("password"))
      .required()
      .messages({
        "any.only": "Passwords must match",
      }),
    age: Joi.number().min(18).max(150).required(),
  }),
};

module.exports = signUpSchema;
