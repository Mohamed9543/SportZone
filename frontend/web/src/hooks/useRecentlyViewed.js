import { useEffect, useState } from 'react';

const STORAGE_KEY = 'sportzone_recently_viewed';
const MAX_ITEMS = 12;

const readStored = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
};

// Enregistre un produit consulté (côté ProductDetail).
export const trackProductView = (productId) => {
  if (!productId) return;
  const ids = readStored().filter((id) => id !== productId);
  ids.unshift(productId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids.slice(0, MAX_ITEMS)));
};

// Lit la liste des IDs récemment consultés (le plus récent en premier).
export const useRecentlyViewed = () => {
  const [ids, setIds] = useState(readStored);
  useEffect(() => {
    setIds(readStored());
  }, []);
  return ids;
};
