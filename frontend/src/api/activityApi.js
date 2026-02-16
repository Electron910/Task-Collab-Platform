import axiosInstance from './axiosInstance';

const activityApi = {
  getActivities: (boardId, params) =>
    axiosInstance.get(`/activities/${boardId}`, { params })
};

export default activityApi;