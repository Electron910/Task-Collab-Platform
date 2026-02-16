import axiosInstance from './axiosInstance';

const searchApi = {
  searchTasks: (boardId, params) =>
    axiosInstance.get(`/search/${boardId}/tasks`, { params })
};

export default searchApi;