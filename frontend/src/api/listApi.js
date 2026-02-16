import axiosInstance from './axiosInstance';

const listApi = {
  createList: (data) => axiosInstance.post('/lists', data),
  updateList: (id, data) => axiosInstance.put(`/lists/${id}`, data),
  deleteList: (id) => axiosInstance.delete(`/lists/${id}`),
  reorderLists: (boardId, listIds) =>
    axiosInstance.put(`/lists/reorder/${boardId}`, { listIds })
};

export default listApi;