import { useDispatch, useSelector } from 'react-redux';
import {
  createTask,
  updateTask,
  deleteTask,
  moveTask,
  setSelectedTask,
  clearSelectedTask
} from '../store/slices/taskSlice';

export function useTasks() {
  const dispatch = useDispatch();
  const taskState = useSelector(state => state.tasks);

  return {
    ...taskState,
    createTask: (data) => dispatch(createTask(data)),
    updateTask: (id, data) => dispatch(updateTask({ id, data })),
    deleteTask: (id) => dispatch(deleteTask(id)),
    moveTask: (id, data) => dispatch(moveTask({ id, data })),
    setSelectedTask: (task) => dispatch(setSelectedTask(task)),
    clearSelectedTask: () => dispatch(clearSelectedTask())
  };
}