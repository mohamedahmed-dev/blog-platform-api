const Joi = require("joi");

module.exports = {
  params: Joi.object({
    userId: Joi.string().hex().length(24).required(),
  }),
  query: Joi.object({
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(100),
    targetType: Joi.string().valid("Post", "Comment"),
  }),
};
