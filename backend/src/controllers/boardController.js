const BoardService = require('../services/boardService');
const SocketService = require('../services/socketService');
const ApiResponse = require('../utils/ApiResponse');

class BoardController {
  static async getBoards(req, res, next) {
    try {
      const result = await BoardService.getBoards(req.user.id, req.query);
      ApiResponse.paginated(res, result.boards, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  static async getBoardById(req, res, next) {
    try {
      const board = await BoardService.getBoardById(req.params.id, req.user.id);
      ApiResponse.success(res, { board });
    } catch (error) {
      next(error);
    }
  }

  static async createBoard(req, res, next) {
    try {
      const board = await BoardService.createBoard(req.body, req.user.id);
      ApiResponse.created(res, { board }, 'Board created successfully');
    } catch (error) {
      next(error);
    }
  }

  static async updateBoard(req, res, next) {
    try {
      const board = await BoardService.updateBoard(req.params.id, req.body, req.user.id);
      SocketService.boardUpdated(req.params.id, board);
      ApiResponse.success(res, { board }, 'Board updated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async deleteBoard(req, res, next) {
    try {
      await BoardService.deleteBoard(req.params.id, req.user.id);
      SocketService.emitToBoard(req.params.id, 'board:deleted', { id: req.params.id });
      ApiResponse.success(res, null, 'Board deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  static async addMember(req, res, next) {
    try {
      const board = await BoardService.addMember(
        req.params.id,
        req.body.email,
        req.body.role,
        req.user.id
      );
      SocketService.memberAdded(req.params.id, board);
      ApiResponse.success(res, { board }, 'Member added successfully');
    } catch (error) {
      next(error);
    }
  }

  static async removeMember(req, res, next) {
    try {
      const board = await BoardService.removeMember(
        req.params.id,
        req.params.memberId,
        req.user.id
      );
      SocketService.memberRemoved(req.params.id, { memberId: req.params.memberId });
      ApiResponse.success(res, { board }, 'Member removed successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = BoardController;