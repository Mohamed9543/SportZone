import { useState, useEffect } from 'react';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUserFromStorage = () => {
      try {
        // Source unique de vérité : les mêmes clés que ShopContext / Login.jsx.
        let userStr = localStorage.getItem('sportzone_user');
        let token = localStorage.getItem('sportzone_token');

        if (!userStr) {
          userStr = sessionStorage.getItem('sportzone_user');
          token = sessionStorage.getItem('sportzone_token');
        }

        if (userStr && token) {
          setUser(JSON.parse(userStr));
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Erreur:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    getUserFromStorage();
    
    const handleStorageChange = () => {
      getUserFromStorage();
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const login = (userData, rememberMe = false) => {
    const userStr = JSON.stringify(userData);
    const token = userData.token || localStorage.getItem('sportzone_token') || sessionStorage.getItem('sportzone_token');

    if (rememberMe) {
      localStorage.setItem('sportzone_user', userStr);
      if (token) localStorage.setItem('sportzone_token', token);
    } else {
      sessionStorage.setItem('sportzone_user', userStr);
      if (token) sessionStorage.setItem('sportzone_token', token);
    }

    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('sportzone_user');
    localStorage.removeItem('sportzone_token');
    sessionStorage.removeItem('sportzone_user');
    sessionStorage.removeItem('sportzone_token');
    setUser(null);
    window.location.href = '/';
  };

  const updateUser = (updatedData) => {
    const currentUser = { ...user, ...updatedData };
    setUser(currentUser);

    const userStr = JSON.stringify(currentUser);
    if (localStorage.getItem('sportzone_user')) {
      localStorage.setItem('sportzone_user', userStr);
    } else if (sessionStorage.getItem('sportzone_user')) {
      sessionStorage.setItem('sportzone_user', userStr);
    }

    return currentUser;
  };

  const isAuthenticated = () => {
    return !!user;
  };

  return {
    user,
    loading,
    login,
    logout,
    updateUser,
    isAuthenticated
  };
};