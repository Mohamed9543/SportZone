import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { KEYS, getJSON, removeItems, setItem, setJSON } from '../lib/storage';
import { onAuthLogout } from '../lib/api';
import i18n from '../lib/i18n';

const ShopContext = createContext(null);

export const useShop = () => {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used within a ShopProvider');
  return ctx;
};

// Clé d'identité d'une ligne de panier : un même produit en deux tailles/couleurs = deux lignes.
export const cartKeyOf = (item) => `${item.id}_${item.size || ''}_${item.color || ''}`;

export const ShopProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [savedForLater, setSavedForLater] = useState([]);
  // Tant que le chargement depuis AsyncStorage n'est pas fini, on ne sauvegarde pas
  // (sinon le panier persisté serait écrasé par la valeur initiale vide).
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const [savedUser, savedCart, savedLater] = await Promise.all([
        getJSON(KEYS.user),
        getJSON(KEYS.cart, []),
        getJSON(KEYS.savedForLater, []),
      ]);
      if (savedUser) setUser(savedUser);
      if (Array.isArray(savedCart)) setCart(savedCart);
      if (Array.isArray(savedLater)) setSavedForLater(savedLater);
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (ready) setJSON(KEYS.cart, cart);
  }, [cart, ready]);

  useEffect(() => {
    if (ready) setJSON(KEYS.savedForLater, savedForLater);
  }, [savedForLater, ready]);

  useEffect(() => onAuthLogout(() => setUser(null)), []);

  const addToCart = useCallback((product, quantity = 1) => {
    const item = {
      id: String(product.id || product._id),
      name: product.name || i18n.t('common.unnamedProduct'),
      price: parseFloat(product.price) || 0,
      image: product.image || product.images?.[0]?.url || '',
      category: product.category || '',
      brand: product.brand || 'SportZone',
      size: product.size || null,
      color: product.color || null,
      quantity,
    };
    const key = cartKeyOf(item);
    setCart((prev) => {
      const idx = prev.findIndex((i) => cartKeyOf(i) === key);
      if (idx < 0) return [...prev, item];
      return prev.map((i, n) => (n === idx ? { ...i, quantity: i.quantity + quantity } : i));
    });
  }, []);

  const removeFromCart = useCallback((key) => setCart((prev) => prev.filter((i) => cartKeyOf(i) !== key)), []);

  const updateQuantity = useCallback(
    (key, qty) => {
      if (qty <= 0) return removeFromCart(key);
      setCart((prev) => prev.map((i) => (cartKeyOf(i) === key ? { ...i, quantity: qty } : i)));
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => setCart([]), []);

  const saveForLater = useCallback(
    (key) => {
      const item = cart.find((i) => cartKeyOf(i) === key);
      if (!item) return;
      setSavedForLater((prev) => [...prev, item]);
      removeFromCart(key);
    },
    [cart, removeFromCart]
  );

  const moveToCart = useCallback(
    (key) => {
      const item = savedForLater.find((i) => cartKeyOf(i) === key);
      if (!item) return;
      setSavedForLater((prev) => prev.filter((i) => cartKeyOf(i) !== key));
      addToCart(item, item.quantity);
    },
    [savedForLater, addToCart]
  );

  const removeSavedForLater = useCallback(
    (key) => setSavedForLater((prev) => prev.filter((i) => cartKeyOf(i) !== key)),
    []
  );

  const login = useCallback(async (userData, token) => {
    await setJSON(KEYS.user, userData);
    if (token) await setItem(KEYS.token, token);
    setUser(userData);
  }, []);

  const logout = useCallback(async () => {
    await removeItems([KEYS.user, KEYS.token]);
    setUser(null);
  }, []);

  const { cartCount, cartTotal } = useMemo(
    () => ({
      cartCount: cart.reduce((sum, i) => sum + (i.quantity || 1), 0),
      cartTotal: cart.reduce((sum, i) => sum + (i.price || 0) * (i.quantity || 1), 0),
    }),
    [cart]
  );

  const value = {
    user, cart, savedForLater, cartCount, cartTotal, ready,
    addToCart, removeFromCart, updateQuantity, clearCart,
    saveForLater, moveToCart, removeSavedForLater, login, logout,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};

export default ShopProvider;
