import { useEffect, useCallback } from 'react';
import { useSocket as useSocketContext } from '../context/SocketContext';

export function useSocketEvents(events = {}) {
  const { socket, connected } = useSocketContext();

  useEffect(() => {
    if (!socket || !connected) return;

    const entries = Object.entries(events);
    entries.forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    return () => {
      entries.forEach(([event, handler]) => {
        socket.off(event, handler);
      });
    };
  }, [socket, connected, events]);

  const emit = useCallback((event, data) => {
    if (socket && connected) {
      socket.emit(event, data);
    }
  }, [socket, connected]);

  const joinBoard = useCallback((boardId) => {
    if (socket && connected) {
      socket.emit('join:board', boardId);
    }
  }, [socket, connected]);

  const leaveBoard = useCallback((boardId) => {
    if (socket && connected) {
      socket.emit('leave:board', boardId);
    }
  }, [socket, connected]);

  return { socket, connected, emit, joinBoard, leaveBoard };
}