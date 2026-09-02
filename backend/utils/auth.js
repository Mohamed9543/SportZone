// src/utils/auth.js

// Vérifier si l'utilisateur est connecté
export const isAuthenticated = () => {
  const token = localStorage.getItem('sportzone_token') || sessionStorage.getItem('sportzone_token');
  return !!token;
};

// Récupérer le token
export const getToken = () => {
  return localStorage.getItem('sportzone_token') || sessionStorage.getItem('sportzone_token');
};

// Récupérer l'utilisateur
export const getUser = () => {
  const userStr = localStorage.getItem('sportzone_user') || sessionStorage.getItem('sportzone_user');
  try {
    return userStr ? JSON.parse(userStr) : null;
  } catch (e) {
    console.error('Erreur parsing user:', e);
    return null;
  }
};

// Sauvegarder l'authentification
export const saveAuth = (token, user, remember = false) => {
  if (remember) {
    localStorage.setItem('sportzone_token', token);
    localStorage.setItem('sportzone_user', JSON.stringify(user));
  } else {
    sessionStorage.setItem('sportzone_token', token);
    sessionStorage.setItem('sportzone_user', JSON.stringify(user));
  }
};

// Déconnexion
export const logout = () => {
  localStorage.removeItem('sportzone_token');
  localStorage.removeItem('sportzone_user');
  sessionStorage.removeItem('sportzone_token');
  sessionStorage.removeItem('sportzone_user');
};

// En-tête Authorization pour les requêtes API
export const authHeader = () => {
  const token = getToken();
  if (token) {
    return { 'Authorization': `Bearer ${token}` };
  }
  return {};
};

// Vérifier et rafraîchir le token
export const checkAuth = async () => {
  const token = getToken();
  if (!token) return false;

  try {
    // Vous pouvez ajouter une vérification du token ici
    return true;
  } catch (error) {
    logout();
    return false;
  }
};