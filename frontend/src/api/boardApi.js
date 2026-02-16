import axiosInstance from './axiosInstance';

const boardApi = {
  getBoards: (params) => axiosInstance.get('/boards', { params }),
  getBoardById: (id) => axiosInstance.get(`/boards/${id}`),
  createBoard: (data) => axiosInstance.post('/boards', data),
  updateBoard: (id, data) => axiosInstance.put(`/boards/${id}`, data),
  deleteBoard: (id) => axiosInstance.delete(`/boards/${id}`),
  addMember: (id, data) => axiosInstance.post(`/boards/${id}/members`, data),
  removeMember: (id, memberId) => axiosInstance.delete(`/boards/${id}/members/${memberId}`)
};

export default boardApi;