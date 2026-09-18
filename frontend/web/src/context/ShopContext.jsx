import React, { createContext, useContext, useState, useEffect } from 'react';

const ShopContext = createContext();

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};

export const ShopProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [savedForLater, setSavedForLater] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);
  // Empêche l'effet de sauvegarde de s'exécuter (et donc d'écraser le panier
  // persisté par une valeur initiale vide) avant que le chargement depuis
  // localStorage n'ait réellement abouti à un re-render. Un simple ref ne
  // suffit pas ici : en React.StrictMode les effets de montage s'exécutent
  // deux fois de façon synchrone, avant tout re-render, donc seul un état
  // (qui ne change qu'après un vrai re-render) protège contre l'écrasement.
  const [initialized, setInitialized] = useState(false);

  // Chargement des données depuis localStorage
  useEffect(() => {
    const loadData = () => {
      try {
        const savedUser = localStorage.getItem('sportzone_user') || sessionStorage.getItem('sportzone_user');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }

        const savedCart = localStorage.getItem('sportzone_cart');
        console.log('🛒 ShopContext - Chargement panier:', savedCart);
        
        if (savedCart) {
          const parsedCart = JSON.parse(savedCart);
          if (Array.isArray(parsedCart)) {
            setCart(parsedCart);
            calculateCartTotals(parsedCart);
          }
        }

        const savedOrders = localStorage.getItem('sportzone_orders');
        if (savedOrders) {
          setOrders(JSON.parse(savedOrders));
        }

        const savedLater = localStorage.getItem('sportzone_saved_for_later');
        if (savedLater) {
          const parsed = JSON.parse(savedLater);
          if (Array.isArray(parsed)) setSavedForLater(parsed);
        }
      } catch (error) {
        console.error('❌ Erreur chargement données:', error);
        localStorage.removeItem('sportzone_cart');
      } finally {
        setInitialized(true);
      }
    };

    loadData();
    
    const handleStorageChange = (e) => {
      if (e.key === 'sportzone_cart') {
        const savedCart = localStorage.getItem('sportzone_cart');
        if (savedCart) {
          try {
            const parsedCart = JSON.parse(savedCart);
            if (Array.isArray(parsedCart)) {
              setCart(parsedCart);
              calculateCartTotals(parsedCart);
            }
          } catch (error) {
            console.error('❌ Erreur parsing cart update:', error);
          }
        }
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const calculateCartTotals = (cartItems) => {
    const count = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
    const total = cartItems.reduce((sum, item) => 
      sum + (item.price || 0) * (item.quantity || 1), 0
    );
    setCartCount(count);
    setCartTotal(total);
  };

  useEffect(() => {
    if (!initialized) return;
    console.log('🛒 ShopContext - Sauvegarde panier:', cart);
    localStorage.setItem('sportzone_cart', JSON.stringify(cart));
    calculateCartTotals(cart);
  }, [cart, initialized]);

  // Clé d'identité d'une ligne de panier : un même produit dans deux tailles/couleurs
  // différentes doit rester deux lignes distinctes.
  const cartKeyOf = (item) => `${item.id}_${item.size || ''}_${item.color || ''}`;

  // FONCTION PRINCIPALE D'AJOUT AU PANIER
  const addToCart = (product, quantity = 1) => {
    const productToAdd = {
      id: String(product.id || product._id || `prod_${Date.now()}`),
      name: product.name || 'Produit sans nom',
      price: parseFloat(product.price) || 0,
      image: product.image || product.images?.[0]?.url || '',
      category: product.category || product.cat || 'Non catégorisé',
      brand: product.brand || 'SportZone',
      size: product.size || null,
      color: product.color || null,
      quantity: quantity
    };
    const key = cartKeyOf(productToAdd);

    setCart(prev => {
      const existingIndex = prev.findIndex(item => cartKeyOf(item) === key);

      if (existingIndex >= 0) {
        const updatedCart = [...prev];
        updatedCart[existingIndex].quantity += quantity;
        return updatedCart;
      } else {
        return [...prev, productToAdd];
      }
    });
  };

  const removeFromCart = (key) => {
    setCart(prev => prev.filter(item => cartKeyOf(item) !== key));
  };

  const updateQuantity = (key, qty) => {
    if (qty <= 0) {
      removeFromCart(key);
      return;
    }

    setCart(prev =>
      prev.map(item =>
        cartKeyOf(item) === key ? { ...item, quantity: qty } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('sportzone_cart');
  };

  useEffect(() => {
    localStorage.setItem('sportzone_saved_for_later', JSON.stringify(savedForLater));
  }, [savedForLater]);

  const saveForLater = (key) => {
    setCart(prev => {
      const item = prev.find(i => cartKeyOf(i) === key);
      if (item) setSavedForLater(saved => [...saved, item]);
      return prev.filter(i => cartKeyOf(i) !== key);
    });
  };

  const moveToCart = (key) => {
    setSavedForLater(prev => {
      const item = prev.find(i => cartKeyOf(i) === key);
      if (item) addToCart(item, item.quantity);
      return prev.filter(i => cartKeyOf(i) !== key);
    });
  };

  const removeSavedForLater = (key) => {
    setSavedForLater(prev => prev.filter(i => cartKeyOf(i) !== key));
  };

  const placeOrder = (orderData) => {
    if (cart.length === 0) {
      return null;
    }

    const newOrder = {
      id: `order_${Date.now()}`,
      date: new Date().toISOString(),
      items: [...cart],
      ...orderData,
      total: cartTotal,
      status: 'pending'
    };

    setOrders(prev => [newOrder, ...prev]);
    localStorage.setItem('sportzone_orders', JSON.stringify([newOrder, ...orders]));
    clearCart();
    
    return newOrder;
  };

  // token/rememberMe sont optionnels : Login.jsx a déjà écrit le vrai JWT en storage avant
  // d'appeler login() — on ne doit jamais le remplacer par une valeur inventée ici.
  const login = (userData, token, rememberMe = true) => {
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem('sportzone_user', JSON.stringify(userData));
    if (token) storage.setItem('sportzone_token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('sportzone_user');
    localStorage.removeItem('sportzone_token');
    sessionStorage.removeItem('sportzone_user');
    sessionStorage.removeItem('sportzone_token');
    setUser(null);
  };

  useEffect(() => {
    const handleAuthLogout = () => setUser(null);
    window.addEventListener('auth:logout', handleAuthLogout);
    return () => window.removeEventListener('auth:logout', handleAuthLogout);
  }, []);

  return (
    <ShopContext.Provider
      value={{
        user,
        cart,
        savedForLater,
        orders,
        cartCount,
        cartTotal,
        cartKeyOf,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        saveForLater,
        moveToCart,
        removeSavedForLater,
        placeOrder,
        login,
        logout,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export default ShopProvider;