const { Op } = require('sequelize');
const { Board, User, BoardMember, List, Task } = require('../models');
const ApiError = require('../utils/ApiError');
const { getPaginationParams, buildPaginationResponse } = require('../utils/helpers');
const ActivityService = require('./activityService');

class BoardService {
  static async getBoards(userId, query) {
    const { page, limit, offset } = getPaginationParams(query);

    const { count, rows } = await Board.findAndCountAll({
      where: {
        is_archived: false,
        [Op.or]: [
          { owner_id: userId },
          { '$members.id$': userId }
        ]
      },
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email', 'avatar_color']
        },
        {
          model: User,
          as: 'members',
          attributes: ['id', 'name', 'email', 'avatar_color'],
          through: { attributes: ['role'] }
        }
      ],
      order: [['created_at', 'DESC']],
      limit,
      offset,
      distinct: true,
      subQuery: false
    });

    return {
      boards: rows,
      pagination: buildPaginationResponse(count, page, limit)
    };
  }

  static async getBoardById(boardId, userId) {
    const board = await Board.findByPk(boardId, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email', 'avatar_color']
        },
        {
          model: User,
          as: 'members',
          attributes: ['id', 'name', 'email', 'avatar_color'],
          through: { attributes: ['role'] }
        },
        {
          model: List,
          as: 'lists',
          where: { is_archived: false },
          required: false,
          order: [['position', 'ASC']],
          include: [
            {
              model: Task,
              as: 'tasks',
              order: [['position', 'ASC']],
              include: [
                {
                  model: User,
                  as: 'assignee',
                  attributes: ['id', 'name', 'email', 'avatar_color']
                },
                {
                  model: User,
                  as: 'creator',
                  attributes: ['id', 'name', 'email', 'avatar_color']
                }
              ]
            }
          ]
        }
      ],
      order: [
        [{ model: List, as: 'lists' }, 'position', 'ASC'],
        [{ model: List, as: 'lists' }, { model: Task, as: 'tasks' }, 'position', 'ASC']
      ]
    });

    if (!board) {
      throw ApiError.notFound('Board not found');
    }

    // Check access
    await this.checkBoardAccess(boardId, userId);

    return board;
  }

  static async createBoard(data, userId) {
    const board = await Board.create({
      ...data,
      owner_id: userId
    });

    // Add owner as a board member
    await BoardMember.create({
      board_id: board.id,
      user_id: userId,
      role: 'owner'
    });

    // Log activity
    await ActivityService.log({
      board_id: board.id,
      user_id: userId,
      action: 'board_created',
      entity_type: 'board',
      entity_id: board.id,
      metadata: { title: board.title }
    });

    // Fetch complete board
    return this.getBoardById(board.id, userId);
  }

  static async updateBoard(boardId, data, userId) {
    await this.checkBoardAccess(boardId, userId, ['owner', 'admin']);

    const board = await Board.findByPk(boardId);
    if (!board) {
      throw ApiError.notFound('Board not found');
    }

    await board.update(data);

    await ActivityService.log({
      board_id: boardId,
      user_id: userId,
      action: 'board_updated',
      entity_type: 'board',
      entity_id: boardId,
      metadata: { changes: data }
    });

    return this.getBoardById(boardId, userId);
  }

  static async deleteBoard(boardId, userId) {
    await this.checkBoardAccess(boardId, userId, ['owner']);

    const board = await Board.findByPk(boardId);
    if (!board) {
      throw ApiError.notFound('Board not found');
    }

    await board.destroy();
    return true;
  }

  static async addMember(boardId, email, role, userId) {
    await this.checkBoardAccess(boardId, userId, ['owner', 'admin']);

    const userToAdd = await User.findOne({ where: { email } });
    if (!userToAdd) {
      throw ApiError.notFound('User not found with that email');
    }

    const existing = await BoardMember.findOne({
      where: { board_id: boardId, user_id: userToAdd.id }
    });

    if (existing) {
      throw ApiError.conflict('User is already a member of this board');
    }

    await BoardMember.create({
      board_id: boardId,
      user_id: userToAdd.id,
      role: role || 'member'
    });

    await ActivityService.log({
      board_id: boardId,
      user_id: userId,
      action: 'member_added',
      entity_type: 'member',
      entity_id: userToAdd.id,
      metadata: { memberName: userToAdd.name, memberEmail: userToAdd.email }
    });

    return this.getBoardById(boardId, userId);
  }

  static async removeMember(boardId, memberId, userId) {
    await this.checkBoardAccess(boardId, userId, ['owner', 'admin']);

    const membership = await BoardMember.findOne({
      where: { board_id: boardId, user_id: memberId }
    });

    if (!membership) {
      throw ApiError.notFound('Member not found on this board');
    }

    if (membership.role === 'owner') {
      throw ApiError.forbidden('Cannot remove the board owner');
    }

    await membership.destroy();

    await ActivityService.log({
      board_id: boardId,
      user_id: userId,
      action: 'member_removed',
      entity_type: 'member',
      entity_id: memberId,
      metadata: {}
    });

    return this.getBoardById(boardId, userId);
  }

  static async checkBoardAccess(boardId, userId, requiredRoles = null) {
    const membership = await BoardMember.findOne({
      where: { board_id: boardId, user_id: userId }
    });

    if (!membership) {
      // Check if user is the owner
      const board = await Board.findByPk(boardId);
      if (!board || board.owner_id !== userId) {
        throw ApiError.forbidden('You do not have access to this board');
      }
      return 'owner';
    }

    if (requiredRoles && !requiredRoles.includes(membership.role)) {
      throw ApiError.forbidden('Insufficient permissions');
    }

    return membership.role;
  }
}

module.exports = BoardService;