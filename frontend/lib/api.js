import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { KEYS, getItem, removeItems } from './storage';

// En dev, Expo Go expose l'IP du PC (ex: 192.168.1.20:8081) : on réutilise cet hôte pour joindre
// le backend (port 5001). "localhost" ne fonctionnerait pas depuis un téléphone.
const BACKEND_PORT = 5001;

const resolveBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
  const hostUri = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost;
  const host = hostUri?.split(':')[0];
  if (host) return `http://${host}:${BACKEND_PORT}`;
  return Platform.OS === 'android' ? `http://10.0.2.2:${BACKEND_PORT}` : `http://localhost:${BACKEND_PORT}`;
};

export const API_BASE_URL = resolveBaseUrl();

const api = axios.create({ baseURL: `${API_BASE_URL}/api`, timeout: 15000 });

api.interceptors.request.use(async (config) => {
  const token = await getItem(KEYS.token);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Notifie le contexte (ShopContext) quand le token est rejeté par le serveur.
const logoutListeners = new Set();
export const onAuthLogout = (fn) => {
  logoutListeners.add(fn);
  return () => logoutListeners.delete(fn);
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await removeItems([KEYS.token, KEYS.user]);
      logoutListeners.forEach((fn) => fn());
    }
    return Promise.reject(error);
  }
);

// Préfixe les URLs d'images relatives (ex: /uploads/xxx.jpg) avec l'origine du backend.
export const resolveImageUrl = (url) => {
  if (!url) return null;
  return url.startsWith('/') ? `${API_BASE_URL}${url}` : url;
};

export const errorMessage = (error, fallback = 'Une erreur est survenue') => {
  if (error?.message === 'Network Error' || error?.code === 'ECONNABORTED') {
    return 'Serveur injoignable. Vérifiez que le backend tourne et que le téléphone est sur le même Wi-Fi.';
  }
  return error?.response?.data?.message || error?.response?.data?.error || fallback;
};

export default api;
