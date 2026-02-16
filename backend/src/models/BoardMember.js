const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const BoardMember = sequelize.define('board_members', {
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
  role: {
    type: DataTypes.ENUM('owner', 'admin', 'member'),
    defaultValue: 'member'
  }
}, {
  indexes: [
    { unique: true, fields: ['board_id', 'user_id'] },
    { fields: ['user_id'] }
  ]
});

module.exports = BoardMember;