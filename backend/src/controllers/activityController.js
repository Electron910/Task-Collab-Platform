const ActivityService = require('../services/activityService');
const BoardService = require('../services/boardService');
const ApiResponse = require('../utils/ApiResponse');

class ActivityController {
  static async getActivities(req, res, next) {
    try {
      await BoardService.checkBoardAccess(req.params.boardId, req.user.id);
      const result = await ActivityService.getActivities(req.params.boardId, req.query);
      ApiResponse.paginated(res, result.activities, result.pagination);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ActivityController;