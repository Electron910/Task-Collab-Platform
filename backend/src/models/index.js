const User = require('./User');
const Board = require('./Board');
const BoardMember = require('./BoardMember');
const List = require('./List');
const Task = require('./Task');
const Activity = require('./Activity');

// User <-> Board (ownership)
User.hasMany(Board, { foreignKey: 'owner_id', as: 'ownedBoards' });
Board.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// Board <-> User (many-to-many through BoardMember)
Board.belongsToMany(User, {
  through: BoardMember,
  foreignKey: 'board_id',
  otherKey: 'user_id',
  as: 'members'
});
User.belongsToMany(Board, {
  through: BoardMember,
  foreignKey: 'user_id',
  otherKey: 'board_id',
  as: 'boards'
});

Board.hasMany(BoardMember, { foreignKey: 'board_id', as: 'boardMembers' });
BoardMember.belongsTo(Board, { foreignKey: 'board_id' });
BoardMember.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Board <-> List
Board.hasMany(List, { foreignKey: 'board_id', as: 'lists', onDelete: 'CASCADE' });
List.belongsTo(Board, { foreignKey: 'board_id' });

// List <-> Task
List.hasMany(Task, { foreignKey: 'list_id', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(List, { foreignKey: 'list_id', as: 'list' });

// Board <-> Task
Board.hasMany(Task, { foreignKey: 'board_id', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(Board, { foreignKey: 'board_id' });

// User <-> Task (assignee)
User.hasMany(Task, { foreignKey: 'assignee_id', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assignee_id', as: 'assignee' });

// User <-> Task (creator)
User.hasMany(Task, { foreignKey: 'creator_id', as: 'createdTasks' });
Task.belongsTo(User, { foreignKey: 'creator_id', as: 'creator' });

// Board <-> Activity
Board.hasMany(Activity, { foreignKey: 'board_id', as: 'activities', onDelete: 'CASCADE' });
Activity.belongsTo(Board, { foreignKey: 'board_id' });

User.hasMany(Activity, { foreignKey: 'user_id', as: 'activities' });
Activity.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  User,
  Board,
  BoardMember,
  List,
  Task,
  Activity
};