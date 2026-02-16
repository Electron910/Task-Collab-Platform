const ListService = require('../services/listService');
const SocketService = require('../services/socketService');
const ApiResponse = require('../utils/ApiResponse');

class ListController {
  static async createList(req, res, next) {
    try {
      const list = await ListService.createList(req.body, req.user.id);
      SocketService.listCreated(req.body.board_id, list);
      ApiResponse.created(res, { list }, 'List created successfully');
    } catch (error) {
      next(error);
    }
  }

  static async updateList(req, res, next) {
    try {
      const list = await ListService.updateList(req.params.id, req.body, req.user.id);
      SocketService.listUpdated(list.board_id, list);
      ApiResponse.success(res, { list }, 'List updated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async deleteList(req, res, next) {
    try {
      const { List } = require('../models');
      const listRecord = await List.findByPk(req.params.id);
      const boardId = listRecord ? listRecord.board_id : null;

      await ListService.deleteList(req.params.id, req.user.id);

      if (boardId) {
        SocketService.listDeleted(boardId, { id: req.params.id });
      }

      ApiResponse.success(res, null, 'List deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  static async reorderLists(req, res, next) {
    try {
      await ListService.reorderLists(req.params.boardId, req.body.listIds, req.user.id);
      SocketService.listsReordered(req.params.boardId, { listIds: req.body.listIds });
      ApiResponse.success(res, null, 'Lists reordered successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ListController;