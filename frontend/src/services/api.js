import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

const getToken = () => localStorage.getItem('sportzone_token') || sessionStorage.getItem('sportzone_token');

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('sportzone_token');
      localStorage.removeItem('sportzone_user');
      sessionStorage.removeItem('sportzone_token');
      sessionStorage.removeItem('sportzone_user');
      window.dispatchEvent(new CustomEvent('auth:logout'));
    }
    return Promise.reject(error);
  }
);

// Préfixe les URLs d'images relatives (ex: /uploads/xxx.jpg) avec l'origine du backend.
export const resolveImageUrl = (url) => {
  if (!url) return '';
  return url.startsWith('/') ? `${API_BASE_URL}${url}` : url;
};

export default api;
