import axios from 'axios';

const api = axios.create({
  baseURL: 'https://project-management-task.onrender.com/api',
});

api.interceptors.request.use(config => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

export default api;
