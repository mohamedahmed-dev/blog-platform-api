const Joi = require("joi");

module.exports = {
  query: Joi.object({
    q: Joi.string()
      .min(2)
      .required()
      .messages({
        "string.min": "Search query must be at least 2 characters",
        "any.required": "Search query is required",
      }),
    page: Joi.number().min(1).default(1),
    limit: Joi.number().min(1).max(100).default(10),
  }),
};
