const Joi = require("joi");

module.exports = {
  body: Joi.object({
    publishedAt: Joi.date()
      .greater("now")
      .required()
      .messages({
        "date.greater": "Scheduled date must be in the future",
        "any.required": "publishedAt is required",
      }),
  }),
};
