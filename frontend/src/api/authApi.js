import axiosInstance from './axiosInstance';

const authApi = {
  signup: (data) => axiosInstance.post('/auth/signup', data),
  login: (data) => axiosInstance.post('/auth/login', data),
  getProfile: () => axiosInstance.get('/auth/profile'),
  getAllUsers: () => axiosInstance.get('/auth/users')
};

export default authApi;