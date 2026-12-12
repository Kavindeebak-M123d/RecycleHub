import axios from 'axios';

const configuredApiBase = import.meta.env.VITE_API_URL?.trim();
if (import.meta.env.PROD) {
  if (!configuredApiBase) {
    throw new Error('Set VITE_API_URL to the deployed API URL or /api proxy path before building for production.');
  }
  if (configuredApiBase.startsWith('/') && !/^\/api\/?$/.test(configuredApiBase)) {
    throw new Error('Production VITE_API_URL must be an absolute API URL or start with /api.');
  }
  if (!configuredApiBase.startsWith('/')) {
    let apiUrl;
    try {
      apiUrl = new URL(configuredApiBase);
    } catch {
      throw new Error('Production VITE_API_URL must be a valid absolute URL or /api.');
    }
    if (!['http:', 'https:'].includes(apiUrl.protocol) || apiUrl.username || apiUrl.password || apiUrl.search || apiUrl.hash || ['localhost', '127.0.0.1', '[::1]'].includes(apiUrl.hostname.toLowerCase()) || apiUrl.hostname.toLowerCase().endsWith('.localhost')) {
      throw new Error('Production VITE_API_URL must be a deployed HTTP(S) API URL without embedded credentials, query, or hash.');
    }
  }
}

const configuredApiRoot = (configuredApiBase || 'http://localhost:5000/api').replace(/\/+$/, '');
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
