const { List, Task, User, Board } = require('../models');
const ApiError = require('../utils/ApiError');
const { generatePosition } = require('../utils/helpers');
const BoardService = require('./boardService');
const ActivityService = require('./activityService');

class ListService {
  static async createList(data, userId) {
    await BoardService.checkBoardAccess(data.board_id, userId);

    // Get max position
    const existingLists = await List.findAll({
      where: { board_id: data.board_id, is_archived: false },
      attributes: ['position'],
      order: [['position', 'DESC']],
      limit: 1
    });

    const position = existingLists.length > 0 
      ? existingLists[0].position + 65536 
      : 65536;

    const list = await List.create({
      title: data.title,
      board_id: data.board_id,
      position
    });

    await ActivityService.log({
      board_id: data.board_id,
      user_id: userId,
      action: 'list_created',
      entity_type: 'list',
      entity_id: list.id,
      metadata: { title: list.title }
    });

    // Return list with empty tasks
    return {
      ...list.toJSON(),
      tasks: []
    };
  }

  static async updateList(listId, data, userId) {
    const list = await List.findByPk(listId);
    if (!list) {
      throw ApiError.notFound('List not found');
    }

    await BoardService.checkBoardAccess(list.board_id, userId);

    await list.update(data);

    await ActivityService.log({
      board_id: list.board_id,
      user_id: userId,
      action: 'list_updated',
      entity_type: 'list',
      entity_id: listId,
      metadata: { changes: data }
    });

    return list;
  }

  static async deleteList(listId, userId) {
    const list = await List.findByPk(listId);
    if (!list) {
      throw ApiError.notFound('List not found');
    }

    await BoardService.checkBoardAccess(list.board_id, userId, ['owner', 'admin']);

    const boardId = list.board_id;

    // Delete all tasks in the list
    await Task.destroy({ where: { list_id: listId } });
    await list.destroy();

    await ActivityService.log({
      board_id: boardId,
      user_id: userId,
      action: 'list_deleted',
      entity_type: 'list',
      entity_id: listId,
      metadata: { title: list.title }
    });

    return true;
  }

  static async reorderLists(boardId, listIds, userId) {
    await BoardService.checkBoardAccess(boardId, userId);

    const updates = listIds.map((id, index) => 
      List.update({ position: (index + 1) * 65536 }, { where: { id, board_id: boardId } })
    );

    await Promise.all(updates);

    return true;
  }
}

module.exports = ListService;