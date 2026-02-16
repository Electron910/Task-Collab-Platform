const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io;

function initializeSocket(server) {
  const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';
  
  console.log('🔌 Socket.IO CORS origin:', corsOrigin);

  io = new Server(server, {
    cors: {
      origin: [corsOrigin, 'http://localhost:3000'],
      methods: ['GET', 'POST'],
      credentials: true
    },
    pingTimeout: 60000,
    pingInterval: 25000,
    transports: ['websocket', 'polling'],
    allowEIO3: true
  });

  // Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userEmail = decoded.email;
      next();
    } catch (err) {
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.userId} (${socket.id})`);

    socket.join(`user:${socket.userId}`);

    socket.on('join:board', (boardId) => {
      socket.join(`board:${boardId}`);
      console.log(`👤 User ${socket.userId} joined board ${boardId}`);
      socket.to(`board:${boardId}`).emit('user:joined', {
        userId: socket.userId,
        boardId
      });
    });

    socket.on('leave:board', (boardId) => {
      socket.leave(`board:${boardId}`);
      console.log(`👤 User ${socket.userId} left board ${boardId}`);
      socket.to(`board:${boardId}`).emit('user:left', {
        userId: socket.userId,
        boardId
      });
    });

    socket.on('task:move', (data) => {
      socket.to(`board:${data.boardId}`).emit('task:moved', data);
    });

    socket.on('task:editing', (data) => {
      socket.to(`board:${data.boardId}`).emit('task:being-edited', {
        ...data,
        userId: socket.userId
      });
    });

    socket.on('task:done-editing', (data) => {
      socket.to(`board:${data.boardId}`).emit('task:editing-done', {
        ...data,
        userId: socket.userId
      });
    });

    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.userId} (${socket.id})`);
    });
  });

  return io;
}

function getIO() {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
}

module.exports = { initializeSocket, getIO };