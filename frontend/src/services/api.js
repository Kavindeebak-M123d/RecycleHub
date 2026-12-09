import axios from 'axios';

export const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const apiOrigin = new URL(apiBase, window.location.origin).origin;

const api = axios.create({
  baseURL: apiBase,
  withCredentials: true
});

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(new Error(error.response?.data?.message || error.message || 'Something went wrong'))
);

export default api;
