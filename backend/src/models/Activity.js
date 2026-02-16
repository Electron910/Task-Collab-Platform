const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Activity = sequelize.define('activities', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  board_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'boards',
      key: 'id'
    }
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  action: {
    type: DataTypes.ENUM(
      'board_created', 'board_updated', 'board_archived',
      'list_created', 'list_updated', 'list_deleted', 'list_archived',
      'task_created', 'task_updated', 'task_deleted', 'task_moved',
      'task_assigned', 'task_unassigned', 'task_completed', 'task_reopened',
      'member_added', 'member_removed'
    ),
    allowNull: false
  },
  entity_type: {
    type: DataTypes.ENUM('board', 'list', 'task', 'member'),
    allowNull: false
  },
  entity_id: {
    type: DataTypes.UUID,
    allowNull: true
  },
  metadata: {
    type: DataTypes.JSONB,
    defaultValue: {}
  }
}, {
  indexes: [
    { fields: ['board_id'] },
    { fields: ['user_id'] },
    { fields: ['created_at'] },
    { fields: ['board_id', 'created_at'] }
  ]
});

module.exports = Activity;