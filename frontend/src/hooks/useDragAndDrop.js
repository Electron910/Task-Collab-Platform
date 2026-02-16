import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { fetchBoardById } from '../store/slices/boardSlice';
import taskApi from '../api/taskApi';
import { calculatePosition } from '../utils/helpers';

export function useDragAndDrop(board) {
  const dispatch = useDispatch();

  const onDragEnd = useCallback(async (result) => {
    const { draggableId, source, destination } = result;

    if (!destination) return;

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const sourceListId = source.droppableId;
    const destListId = destination.droppableId;

    // Find lists
    const sourceList = board?.lists?.find(l => l.id === sourceListId);
    const destList = board?.lists?.find(l => l.id === destListId);

    if (!sourceList || !destList) return;

    // Calculate new position
    const destTasks = [...(destList.tasks || [])];

    // If moving within same list, remove from source first
    if (sourceListId === destListId) {
      const [removed] = destTasks.splice(source.index, 1);
      destTasks.splice(destination.index, 0, removed);
    }

    let newPosition;
    if (sourceListId !== destListId) {
      // Moving to different list
      if (destTasks.length === 0) {
        newPosition = 65536;
      } else if (destination.index === 0) {
        newPosition = (destTasks[0]?.position || 65536) / 2;
      } else if (destination.index >= destTasks.length) {
        newPosition = (destTasks[destTasks.length - 1]?.position || 0) + 65536;
      } else {
        const before = destTasks[destination.index - 1]?.position || 0;
        const after = destTasks[destination.index]?.position || before + 131072;
        newPosition = calculatePosition(before, after);
      }
    } else {
      // Reordering within same list
      if (destination.index === 0) {
        newPosition = (destTasks[0]?.position || 65536) / 2;
      } else if (destination.index >= destTasks.length - 1) {
        newPosition = (destTasks[destTasks.length - 1]?.position || 0) + 65536;
      } else {
        const before = destTasks[destination.index - 1]?.position || 0;
        const after = destTasks[destination.index + 1]?.position || before + 131072;
        newPosition = calculatePosition(before, after);
      }
    }

    try {
      await taskApi.moveTask(draggableId, {
        list_id: destListId,
        position: Math.floor(newPosition),
        board_id: board.id
      });

      // Refresh board data
      dispatch(fetchBoardById(board.id));
    } catch (error) {
      console.error('Failed to move task:', error);
      dispatch(fetchBoardById(board.id));
    }
  }, [board, dispatch]);

  return { onDragEnd };
}