import axiosInstance from './axiosInstance';

const taskApi = {
  createTask: (data) => axiosInstance.post('/tasks', data),
  getTask: (id) => axiosInstance.get(`/tasks/${id}`),
  updateTask: (id, data) => axiosInstance.put(`/tasks/${id}`, data),
  deleteTask: (id) => axiosInstance.delete(`/tasks/${id}`),
  moveTask: (id, data) => axiosInstance.put(`/tasks/${id}/move`, data),
  reorderTasks: (listId, data) => axiosInstance.put(`/tasks/reorder/${listId}`, data)
};

export default taskApi;