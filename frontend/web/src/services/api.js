import axios from 'axios';

// Par défaut, le backend est sur la même machine que celui qui sert le frontend (port 5001) :
// ainsi l'app fonctionne aussi depuis un téléphone (Expo Go) qui ouvre http://<ip-du-pc>:5173.
export const API_BASE_URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:5001`;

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
