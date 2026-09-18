import { useEffect, useState } from 'react';
import { KEYS, getJSON, setJSON } from './storage';

const MAX_ITEMS = 12;

// Enregistre un produit consulté (depuis la fiche produit).
export const trackProductView = async (productId) => {
  if (!productId) return;
  const ids = (await getJSON(KEYS.recentlyViewed, [])).filter((id) => id !== productId);
  ids.unshift(productId);
  await setJSON(KEYS.recentlyViewed, ids.slice(0, MAX_ITEMS));
};

// IDs récemment consultés (le plus récent en premier). `refreshKey` force une relecture.
export const useRecentlyViewed = (refreshKey) => {
  const [ids, setIds] = useState([]);
  useEffect(() => {
    getJSON(KEYS.recentlyViewed, []).then((v) => setIds(Array.isArray(v) ? v : []));
  }, [refreshKey]);
  return ids;
};
