const { getIO } = require('../config/socket');

class SocketService {
  static emitToBoard(boardId, event, data) {
    try {
      const io = getIO();
      io.to(`board:${boardId}`).emit(event, data);
    } catch (error) {
      console.error('Socket emit error:', error.message);
    }
  }

  static emitToUser(userId, event, data) {
    try {
      const io = getIO();
      io.to(`user:${userId}`).emit(event, data);
    } catch (error) {
      console.error('Socket emit error:', error.message);
    }
  }

  // Board events
  static boardUpdated(boardId, data) {
    this.emitToBoard(boardId, 'board:updated', data);
  }

  // List events
  static listCreated(boardId, data) {
    this.emitToBoard(boardId, 'list:created', data);
  }

  static listUpdated(boardId, data) {
    this.emitToBoard(boardId, 'list:updated', data);
  }

  static listDeleted(boardId, data) {
    this.emitToBoard(boardId, 'list:deleted', data);
  }

  static listsReordered(boardId, data) {
    this.emitToBoard(boardId, 'lists:reordered', data);
  }

  // Task events
  static taskCreated(boardId, data) {
    this.emitToBoard(boardId, 'task:created', data);
  }

  static taskUpdated(boardId, data) {
    this.emitToBoard(boardId, 'task:updated', data);
  }

  static taskDeleted(boardId, data) {
    this.emitToBoard(boardId, 'task:deleted', data);
  }

  static taskMoved(boardId, data) {
    this.emitToBoard(boardId, 'task:moved', data);
  }

  static tasksReordered(boardId, data) {
    this.emitToBoard(boardId, 'tasks:reordered', data);
  }

  // Member events
  static memberAdded(boardId, data) {
    this.emitToBoard(boardId, 'member:added', data);
  }

  static memberRemoved(boardId, data) {
    this.emitToBoard(boardId, 'member:removed', data);
  }

  // Activity events
  static activityCreated(boardId, data) {
    this.emitToBoard(boardId, 'activity:created', data);
  }
}

module.exports = SocketService;