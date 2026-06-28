import axios from 'axios';

const BASE_URL = 'https://deukway-backend-production.up.railway.app/api';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use(function(config) {
  var token = localStorage.getItem('admin_token');
  if (token) config.headers.Authorization = 'Bearer ' + token;
  return config;
});

export default api;