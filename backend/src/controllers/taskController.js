const TaskService = require('../services/taskService');
const SocketService = require('../services/socketService');
const ApiResponse = require('../utils/ApiResponse');

class TaskController {
  static async createTask(req, res, next) {
    try {
      const task = await TaskService.createTask(req.body, req.user.id);
      SocketService.taskCreated(req.body.board_id, task);
      ApiResponse.created(res, { task }, 'Task created successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getTask(req, res, next) {
    try {
      const task = await TaskService.getTaskById(req.params.id, req.user.id);
      ApiResponse.success(res, { task });
    } catch (error) {
      next(error);
    }
  }

  static async updateTask(req, res, next) {
    try {
      const task = await TaskService.updateTask(req.params.id, req.body, req.user.id);
      SocketService.taskUpdated(task.board_id, task);
      ApiResponse.success(res, { task }, 'Task updated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async deleteTask(req, res, next) {
    try {
      const result = await TaskService.deleteTask(req.params.id, req.user.id);
      SocketService.taskDeleted(result.board_id, result);
      ApiResponse.success(res, null, 'Task deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  static async moveTask(req, res, next) {
    try {
      const task = await TaskService.moveTask(req.params.id, req.body, req.user.id);
      SocketService.taskMoved(req.body.board_id, {
        task,
        fromListId: req.body.fromListId,
        toListId: req.body.list_id,
        position: req.body.position
      });
      ApiResponse.success(res, { task }, 'Task moved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async reorderTasks(req, res, next) {
    try {
      await TaskService.reorderTasks(req.params.listId, req.body.taskIds, req.user.id);
      SocketService.tasksReordered(req.body.boardId, {
        listId: req.params.listId,
        taskIds: req.body.taskIds
      });
      ApiResponse.success(res, null, 'Tasks reordered successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TaskController;