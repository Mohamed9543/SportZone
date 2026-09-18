import AsyncStorage from '@react-native-async-storage/async-storage';

export const KEYS = {
  token: 'sportzone_token',
  user: 'sportzone_user',
  cart: 'sportzone_cart',
  savedForLater: 'sportzone_saved_for_later',
  recentlyViewed: 'sportzone_recently_viewed',
  language: 'sportzone_language',
};

export const getJSON = async (key, fallback = null) => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const setJSON = (key, value) => AsyncStorage.setItem(key, JSON.stringify(value));
export const getItem = (key) => AsyncStorage.getItem(key);
export const setItem = (key, value) => AsyncStorage.setItem(key, value);
export const removeItems = (keys) => AsyncStorage.multiRemove(keys);
