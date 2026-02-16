const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Task = sequelize.define('tasks', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING(500),
    allowNull: false,
    validate: {
      len: [1, 500]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  list_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'lists',
      key: 'id'
    }
  },
  board_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'boards',
      key: 'id'
    }
  },
  position: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
    defaultValue: 'medium'
  },
  due_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  assignee_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  creator_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  is_completed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  labels: {
    type: DataTypes.JSONB,
    defaultValue: []
  }
}, {
  indexes: [
    { fields: ['list_id'] },
    { fields: ['board_id'] },
    { fields: ['assignee_id'] },
    { fields: ['creator_id'] },
    { fields: ['position'] },
    { fields: ['list_id', 'position'] },
    { fields: ['priority'] },
    { fields: ['is_completed'] },
    {
      fields: ['title'],
      using: 'gin',
      operator: 'gin_trgm_ops',
      name: 'tasks_title_search_idx'
    }
  ]
});

module.exports = Task;