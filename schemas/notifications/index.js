const Joi = require("joi");
const { isValidObjectId } = require("mongoose");

module.exports = {
  notificationIdSchema: {
    params: Joi.object({
      notificationId: Joi.string()
        .required()
        .custom((value, helpers) => {
          if (!isValidObjectId(value)) {
            return helpers.error("any.invalid");
          }
          return value;
        })
        .messages({
          "any.required": "Notification ID is required",
          "any.invalid": "Invalid notification ID format",
        }),
    }),
  },

  paginationSchema: {
    query: Joi.object({
      page: Joi.number().min(1).default(1),
      limit: Joi.number().min(1).max(100).default(10),
      read: Joi.string().valid("true", "false"),
    }),
  },
};
