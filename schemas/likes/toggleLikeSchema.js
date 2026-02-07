const Joi = require("joi");

module.exports = {
  body: Joi.object({
    targetType: Joi.string().valid("Post", "Comment").required(),
    targetId: Joi.string().hex().length(24).required(),
  }),
};
