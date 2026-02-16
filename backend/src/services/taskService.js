const { Op } = require('sequelize');
const { Task, List, User, Board } = require('../models');
const ApiError = require('../utils/ApiError');
const BoardService = require('./boardService');
const ActivityService = require('./activityService');
const { getPaginationParams, buildPaginationResponse } = require('../utils/helpers');

class TaskService {
  static async createTask(data, userId) {
    await BoardService.checkBoardAccess(data.board_id, userId);

    const existingTasks = await Task.findAll({
      where: { list_id: data.list_id },
      attributes: ['position'],
      order: [['position', 'DESC']],
      limit: 1
    });

    const position = existingTasks.length > 0
      ? existingTasks[0].position + 65536
      : 65536;

    const task = await Task.create({
      ...data,
      creator_id: userId,
      position
    });

    await ActivityService.log({
      board_id: data.board_id,
      user_id: userId,
      action: 'task_created',
      entity_type: 'task',
      entity_id: task.id,
      metadata: { title: task.title, listId: data.list_id }
    });

    return Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'avatar_color'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'avatar_color'] }
      ]
    });
  }

  static async updateTask(taskId, data, userId) {
    const task = await Task.findByPk(taskId);
    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    await BoardService.checkBoardAccess(task.board_id, userId);

    const oldAssigneeId = task.assignee_id;

    await task.update(data);

    if (data.assignee_id !== undefined && data.assignee_id !== oldAssigneeId) {
      const action = data.assignee_id ? 'task_assigned' : 'task_unassigned';
      await ActivityService.log({
        board_id: task.board_id,
        user_id: userId,
        action,
        entity_type: 'task',
        entity_id: taskId,
        metadata: { title: task.title, assigneeId: data.assignee_id }
      });
    } else if (data.is_completed !== undefined) {
      const action = data.is_completed ? 'task_completed' : 'task_reopened';
      await ActivityService.log({
        board_id: task.board_id,
        user_id: userId,
        action,
        entity_type: 'task',
        entity_id: taskId,
        metadata: { title: task.title }
      });
    } else {
      await ActivityService.log({
        board_id: task.board_id,
        user_id: userId,
        action: 'task_updated',
        entity_type: 'task',
        entity_id: taskId,
        metadata: { title: task.title, changes: Object.keys(data) }
      });
    }

    return Task.findByPk(taskId, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'avatar_color'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'avatar_color'] }
      ]
    });
  }

  static async deleteTask(taskId, userId) {
    const task = await Task.findByPk(taskId);
    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    await BoardService.checkBoardAccess(task.board_id, userId);

    const boardId = task.board_id;
    const title = task.title;
    const listId = task.list_id;

    await task.destroy();

    await ActivityService.log({
      board_id: boardId,
      user_id: userId,
      action: 'task_deleted',
      entity_type: 'task',
      entity_id: taskId,
      metadata: { title, listId }
    });

    return { id: taskId, list_id: listId, board_id: boardId };
  }

  static async moveTask(taskId, { list_id, position, board_id }, userId) {
    const task = await Task.findByPk(taskId);
    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    await BoardService.checkBoardAccess(task.board_id, userId);

    const oldListId = task.list_id;
    const oldPosition = task.position;

    if (list_id !== oldListId) {
      await Task.update(
        { position: Task.sequelize.literal('position + 65536') },
        {
          where: {
            list_id: list_id,
            position: { [Op.gte]: position }
          }
        }
      );
    }

    await task.update({
      list_id,
      position,
      board_id
    });

    await ActivityService.log({
      board_id: task.board_id,
      user_id: userId,
      action: 'task_moved',
      entity_type: 'task',
      entity_id: taskId,
      metadata: {
        title: task.title,
        fromListId: oldListId,
        toListId: list_id,
        position
      }
    });

    return Task.findByPk(taskId, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'avatar_color'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'avatar_color'] }
      ]
    });
  }

  static async reorderTasks(listId, taskIds, userId) {
    const list = await List.findByPk(listId);
    if (!list) {
      throw ApiError.notFound('List not found');
    }

    await BoardService.checkBoardAccess(list.board_id, userId);

    const updates = taskIds.map((id, index) =>
      Task.update(
        { position: (index + 1) * 65536 },
        { where: { id, list_id: listId } }
      )
    );

    await Promise.all(updates);
    return true;
  }

  static async getTaskById(taskId, userId) {
    const task = await Task.findByPk(taskId, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'avatar_color'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'avatar_color'] },
        { model: List, as: 'list', attributes: ['id', 'title'] }
      ]
    });

    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    await BoardService.checkBoardAccess(task.board_id, userId);

    return task;
  }

  static async searchTasks(boardId, query, userId) {
    await BoardService.checkBoardAccess(boardId, userId);

    const { page, limit, offset } = getPaginationParams(query);
    const searchTerm = query.q || '';
    const priority = query.priority;
    const assigneeId = query.assignee_id;
    const isCompleted = query.is_completed;

    const where = { board_id: boardId };

    if (searchTerm) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${searchTerm}%` } },
        { description: { [Op.iLike]: `%${searchTerm}%` } }
      ];
    }

    if (priority) {
      where.priority = priority;
    }

    if (assigneeId) {
      where.assignee_id = assigneeId;
    }

    if (isCompleted !== undefined) {
      where.is_completed = isCompleted === 'true';
    }

    const { count, rows } = await Task.findAndCountAll({
      where,
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'avatar_color'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'avatar_color'] },
        { model: List, as: 'list', attributes: ['id', 'title'] }
      ],
      order: [['created_at', 'DESC']],
      limit,
      offset
    });

    return {
      tasks: rows,
      pagination: buildPaginationResponse(count, page, limit)
    };
  }
}

module.exports = TaskService;