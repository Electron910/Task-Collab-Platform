const Joi = require('joi');

const createListSchema = Joi.object({
  title: Joi.string().min(1).max(200).required()
    .messages({
      'any.required': 'List title is required'
    }),
  board_id: Joi.string().uuid().required()
});

const updateListSchema = Joi.object({
  title: Joi.string().min(1).max(200),
  position: Joi.number().integer().min(0),
  is_archived: Joi.boolean()
}).min(1);

const reorderListSchema = Joi.object({
  listIds: Joi.array().items(Joi.string().uuid()).required()
});

module.exports = { createListSchema, updateListSchema, reorderListSchema };