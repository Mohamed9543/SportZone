import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

export const KEYS = {
  token: 'sportzone_token',
  user: 'sportzone_user',
  cart: 'sportzone_cart',
  savedForLater: 'sportzone_saved_for_later',
  recentlyViewed: 'sportzone_recently_viewed',
  language: 'sportzone_language',
};

// Le jeton de session (JWT) est un secret : stocké dans le Keychain (iOS) / Keystore (Android) via expo-secure-store.
// Le web n'a pas de stockage sécurisé natif : repli sur AsyncStorage (localStorage).
const SECURE_KEYS = new Set([KEYS.token]);
const useSecure = (key) => Platform.OS !== 'web' && SECURE_KEYS.has(key);

export const getJSON = async (key, fallback = null) => {
  try {
    const raw = await getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const setJSON = (key, value) => setItem(key, JSON.stringify(value));

export const getItem = async (key) => {
  if (useSecure(key)) {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  }
  return AsyncStorage.getItem(key);
};

export const setItem = async (key, value) => {
  if (useSecure(key)) return SecureStore.setItemAsync(key, value);
  return AsyncStorage.setItem(key, value);
};

export const removeItems = async (keys) => {
  const secure = keys.filter(useSecure);
  const plain = keys.filter((k) => !useSecure(k));
  await Promise.all([
    ...secure.map((k) => SecureStore.deleteItemAsync(k).catch(() => {})),
    plain.length ? AsyncStorage.multiRemove(plain) : Promise.resolve(),
  ]);
};
