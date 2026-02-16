const TaskService = require('../services/taskService');
const ApiResponse = require('../utils/ApiResponse');

class SearchController {
  static async searchTasks(req, res, next) {
    try {
      const result = await TaskService.searchTasks(
        req.params.boardId,
        req.query,
        req.user.id
      );
      ApiResponse.paginated(res, result.tasks, result.pagination);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = SearchController;