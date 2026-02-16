const Joi = require('joi');

const createTaskSchema = Joi.object({
  title: Joi.string().min(1).max(500).required(),
  description: Joi.string().max(5000).allow('', null),
  list_id: Joi.string().uuid().required(),
  board_id: Joi.string().uuid().required(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').default('medium'),
  due_date: Joi.date().iso().allow(null),
  assignee_id: Joi.string().uuid().allow(null),
  labels: Joi.array().items(Joi.string()).default([])
});

const updateTaskSchema = Joi.object({
  title: Joi.string().min(1).max(500),
  description: Joi.string().max(5000).allow('', null),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent'),
  due_date: Joi.date().iso().allow(null),
  assignee_id: Joi.string().uuid().allow(null),
  is_completed: Joi.boolean(),
  labels: Joi.array().items(Joi.string())
}).min(1);

const moveTaskSchema = Joi.object({
  list_id: Joi.string().uuid().required(),
  position: Joi.number().integer().min(0).required(),
  board_id: Joi.string().uuid().required()
});

module.exports = { createTaskSchema, updateTaskSchema, moveTaskSchema };