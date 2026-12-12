import axios from 'axios';

const configuredApiBase = import.meta.env.VITE_API_URL?.trim();
const configuredApiRoot = import.meta.env.PROD
  ? '/api'
  : (configuredApiBase || 'http://localhost:5000/api').replace(/\/+$/, '');
export const apiBase = configuredApiRoot.toLowerCase().endsWith('/api')
  ? configuredApiRoot
  : `${configuredApiRoot}/api`;
export const apiOrigin = new URL(apiBase, window.location.origin).origin;
const AUTH_TOKEN_KEY = 'recyclehub_token';

const api = axios.create({
  baseURL: apiBase,
  withCredentials: true
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) localStorage.removeItem(AUTH_TOKEN_KEY);
    return Promise.reject(new Error(error.response?.data?.message || error.message || 'Something went wrong'));
  }
);

export function setAuthToken(token) {
  if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
  else localStorage.removeItem(AUTH_TOKEN_KEY);
}

export default api;
