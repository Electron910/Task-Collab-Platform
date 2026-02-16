const Joi = require('joi');

const createBoardSchema = Joi.object({
  title: Joi.string().min(1).max(200).required()
    .messages({
      'string.min': 'Board title is required',
      'string.max': 'Board title must be at most 200 characters',
      'any.required': 'Board title is required'
    }),
  description: Joi.string().max(2000).allow('', null),
  background_color: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).optional()
});

const updateBoardSchema = Joi.object({
  title: Joi.string().min(1).max(200),
  description: Joi.string().max(2000).allow('', null),
  background_color: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/),
  is_archived: Joi.boolean()
}).min(1);

const addMemberSchema = Joi.object({
  email: Joi.string().email().required()
    .messages({
      'string.email': 'Please provide a valid email',
      'any.required': 'Email is required'
    }),
  role: Joi.string().valid('admin', 'member').default('member')
});

module.exports = { createBoardSchema, updateBoardSchema, addMemberSchema };