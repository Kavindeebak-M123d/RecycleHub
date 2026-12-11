import axios from 'axios';

const configuredApiBase = import.meta.env.VITE_API_URL?.trim();
if (import.meta.env.PROD) {
  let hostname = '';
  try {
    hostname = new URL(configuredApiBase, window.location.origin).hostname.toLowerCase();
  } catch {
    throw new Error('Set VITE_API_URL to the deployed backend URL before building for production.');
  }
  if (!configuredApiBase || hostname === 'localhost' || hostname.endsWith('.localhost') || hostname === '127.0.0.1' || hostname === '[::1]') {
    throw new Error('Set VITE_API_URL to the deployed backend URL before building for production.');
  }
}

const configuredApiRoot = (configuredApiBase || 'http://localhost:5000/api').replace(/\/+$/, '');
export const apiBase = configuredApiRoot.toLowerCase().endsWith('/api')
  ? configuredApiRoot
  : `${configuredApiRoot}/api`;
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
