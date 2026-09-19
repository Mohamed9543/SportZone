import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mêmes clés de stockage que l'Admin web (localStorage → AsyncStorage).
export const TOKEN_KEY = 'sportzone_admin_token';
export const USER_KEY = 'sportzone_admin_user';

// En dev, Expo Go expose l'IP du PC : le backend (inchangé) tourne sur cette machine, port 5001.
const BACKEND_PORT = 5001;

const resolveBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
  const hostUri = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost;
  const host = hostUri?.split(':')[0];
  if (host) return `http://${host}:${BACKEND_PORT}`;
  return Platform.OS === 'android' ? `http://10.0.2.2:${BACKEND_PORT}` : `http://localhost:${BACKEND_PORT}`;
};

export const API_BASE_URL = resolveBaseUrl();

const api = axios.create({ baseURL: `${API_BASE_URL}/api` });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Équivalent de l'événement window 'admin-auth:logout' de l'Admin web.
const logoutListeners = new Set();
export const onAdminLogout = (fn) => {
  logoutListeners.add(fn);
  return () => logoutListeners.delete(fn);
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
      logoutListeners.forEach((fn) => fn());
    }
    return Promise.reject(error);
  }
);

export const resolveImageUrl = (url) => {
  if (!url) return '';
  return url.startsWith('/') ? `${API_BASE_URL}${url}` : url;
};

export default api;
