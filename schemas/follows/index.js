const Joi = require("joi");
const { isValidObjectId } = require("mongoose");

module.exports = {
  followUserSchema: {
    params: Joi.object({
      userId: Joi.string()
        .required()
        .custom((value, helpers) => {
          if (!isValidObjectId(value)) {
            return helpers.error("any.invalid");
          }
          return value;
        })
        .messages({
          "any.required": "User ID is required",
          "any.invalid": "Invalid user ID format",
        }),
    }),
  },

  paginationSchema: {
    query: Joi.object({
      page: Joi.number().min(1).default(1),
      limit: Joi.number().min(1).max(100).default(10),
    }),
  },
};
