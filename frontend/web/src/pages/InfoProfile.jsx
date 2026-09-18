import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Mail, Phone, MapPin, Calendar, Edit,
  ShoppingBag, Package, CreditCard, LogOut,
  Shield, Heart, Settings, Upload, ShoppingCart,
  Star, TrendingUp, Trash2, Lock, Plus, X
} from 'lucide-react';
import api, { resolveImageUrl } from '../services/api';
import { useShop } from '../context/ShopContext';

const InfoProfile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [offlineMode, setOfflineMode] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });
  const [addressForm, setAddressForm] = useState({ label: '', fullName: '', phone: '', street: '', city: '', zipCode: '', country: 'Tunisie' });
  const [showAddressForm, setShowAddressForm] = useState(false);

  const navigate = useNavigate();
  const { cart: contextCart, user: contextUser, logout: contextLogout, addToCart } = useShop(); // Utilisation du contexte

  // Récupérer le token d'authentification
  const getAuthToken = () => {
    return localStorage.getItem('sportzone_token') || sessionStorage.getItem('sportzone_token');
  };

  // Récupérer l'utilisateur depuis les sources disponibles
  const getUserFromSources = () => {
    // Priorité 1: ShopContext
    if (contextUser) return contextUser;
    
    // Priorité 2: localStorage/sessionStorage
    const userStr = localStorage.getItem('sportzone_user') || sessionStorage.getItem('sportzone_user');
    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch (e) {
      return null;
    }
  };

  useEffect(() => {
    fetchUserProfile();
    fetchUserOrders();
    fetchWishlist();
    fetchAddresses();

    // Détecter le mode hors ligne
    const handleOnlineStatus = () => {
      setOfflineMode(!navigator.onLine);
    };
    
    window.addEventListener('online', handleOnlineStatus);
    window.addEventListener('offline', handleOnlineStatus);
    handleOnlineStatus(); // Vérifier l'état initial
    
    return () => {
      window.removeEventListener('online', handleOnlineStatus);
      window.removeEventListener('offline', handleOnlineStatus);
    };
  }, []);

  const fetchUserProfile = async () => {
    try {
      const token = getAuthToken();
      const storedUser = getUserFromSources();
      
      // Si pas de token ET pas d'utilisateur stocké, rediriger
      if (!token && !storedUser) {
        navigate('/login');
        return;
      }

      // Essayer l'API si en ligne
      if (navigator.onLine && token) {
        try {
          const response = await api.get('/auth/profile', { timeout: 5000 });

          if (response.data.success) {
            const userData = response.data.user;
            setUser(userData);
            initializeFormData(userData);
            
            // Synchroniser avec localStorage
            syncUserToLocalStorage(userData);
            setOfflineMode(false);
            return;
          }
        } catch (apiError) {
          console.warn('API non disponible, utilisation des données locales:', apiError.message);
          setOfflineMode(true);
        }
      }

      // Fallback aux données locales
      if (storedUser) {
        setUser(storedUser);
        initializeFormData(storedUser);
        setOfflineMode(true);
      } else {
        navigate('/login');
      }
    } catch (error) {
      console.error('Erreur récupération profil:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchUserOrders = async () => {
    // Priorité aux commandes du contexte si disponibles
    const storedOrders = localStorage.getItem('sportzone_orders');
    if (storedOrders) {
      try {
        const parsedOrders = JSON.parse(storedOrders);
        if (Array.isArray(parsedOrders)) {
          setOrders(parsedOrders);
          return;
        }
      } catch (error) {
        console.warn('Erreur parsing commandes locales:', error);
      }
    }

    // Sinon essayer l'API
    try {
      const token = getAuthToken();
      if (!token || offlineMode) return;

      const response = await api.get('/orders/my-orders');

      if (response.data.success) {
        setOrders(response.data.orders);
        // Sauvegarder localement
        localStorage.setItem('sportzone_orders', JSON.stringify(response.data.orders));
      }
    } catch (error) {
      console.warn('Erreur récupération commandes API:', error.message);
    }
  };

  const fetchWishlist = async () => {
    try {
      const { data } = await api.get('/auth/wishlist');
      setWishlist(data.wishlist || []);
    } catch (error) {
      console.warn('Erreur récupération wishlist:', error.message);
    }
  };

  const fetchAddresses = async () => {
    try {
      const { data } = await api.get('/auth/addresses');
      setAddresses(data.addresses || []);
    } catch (error) {
      console.warn('Erreur récupération adresses:', error.message);
    }
  };

  const handleRemoveFromWishlist = async (productId) => {
    try {
      await api.delete(`/auth/wishlist/${productId}`);
      setWishlist((prev) => prev.filter((p) => p._id !== productId));
    } catch (error) {
      alert('Impossible de retirer cet article de la wishlist');
    }
  };

  const handleMoveWishlistToCart = (product) => {
    addToCart({ id: product._id, name: product.name, price: product.price, image: product.image || resolveImageUrl(product.images?.[0]?.url), category: product.category, brand: product.brand }, 1);
    handleRemoveFromWishlist(product._id);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMessage({ type: '', text: '' });
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Les mots de passe ne correspondent pas' });
      return;
    }
    try {
      await api.put('/auth/password', { currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword });
      setPasswordMessage({ type: 'success', text: 'Mot de passe modifié avec succès' });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      setPasswordMessage({ type: 'error', text: error.response?.data?.message || 'Erreur lors du changement de mot de passe' });
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/addresses', addressForm);
      setAddresses(data.addresses || []);
      setAddressForm({ label: '', fullName: '', phone: '', street: '', city: '', zipCode: '', country: 'Tunisie' });
      setShowAddressForm(false);
    } catch (error) {
      alert("Impossible d'ajouter cette adresse");
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const { data } = await api.delete(`/auth/addresses/${addressId}`);
      setAddresses(data.addresses || []);
    } catch (error) {
      alert("Impossible de supprimer cette adresse");
    }
  };

  const initializeFormData = (userData) => {
    setFormData({
      firstName: userData.firstName || '',
      lastName: userData.lastName || '',
      email: userData.email || '',
      phone: userData.phone || '',
      address: userData.address || {
        street: '',
        city: '',
        zipCode: '',
        country: 'Tunisie'
      }
    });
    setAvatarPreview(resolveImageUrl(userData.avatar) || '');
  };

  const syncUserToLocalStorage = (userData) => {
    const userToStore = {
      ...userData,
      password: undefined // Ne pas stocker le mot de passe
    };
    
    const storage = localStorage.getItem('sportzone_token') ? localStorage : sessionStorage;
    storage.setItem('sportzone_user', JSON.stringify(userToStore));
  };

  const handleLogout = () => {
    // Utiliser la fonction de déconnexion du contexte
    if (contextLogout) {
      contextLogout();
    } else {
      // Fallback manuel
      localStorage.removeItem('sportzone_token');
      localStorage.removeItem('sportzone_user');
      localStorage.removeItem('sportzone_orders');
      sessionStorage.removeItem('sportzone_token');
      sessionStorage.removeItem('sportzone_user');
    }
    navigate('/login');
  };

  const handleEditToggle = () => {
    if (offlineMode && !isEditing) {
      alert('Mode hors ligne: Les modifications seront sauvegardées localement et synchronisées plus tard.');
    }
    setIsEditing(!isEditing);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('address.')) {
      const addressField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [addressField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Vérifier la taille du fichier (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('L\'image est trop volumineuse. Taille maximum: 5MB');
        return;
      }
      
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const token = getAuthToken();
      
      // En mode hors ligne, sauvegarder localement seulement
      if (offlineMode || !token) {
        const updatedUser = {
          ...user,
          ...formData,
          updatedAt: new Date().toISOString(),
          avatar: avatarPreview
        };
        
        setUser(updatedUser);
        syncUserToLocalStorage(updatedUser);
        
        setIsEditing(false);
        alert('Profil sauvegardé localement. Synchronisation à la prochaine connexion.');
        return;
      }
      
      // En ligne, envoyer à l'API
      const dataToSend = new FormData();
      
      // Ajouter les champs texte
      Object.keys(formData).forEach(key => {
        if (key === 'address') {
          dataToSend.append(key, JSON.stringify(formData[key]));
        } else {
          dataToSend.append(key, formData[key]);
        }
      });
      
      // Ajouter l'avatar s'il y en a un nouveau
      if (avatarFile) {
        dataToSend.append('avatar', avatarFile);
      }
      
      const response = await api.put('/auth/profile', dataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        const updatedUser = { ...user, ...response.data.user };
        setUser(updatedUser);
        syncUserToLocalStorage(updatedUser);
        
        setIsEditing(false);
        alert('Profil mis à jour avec succès!');
      }
    } catch (error) {
      console.error('Erreur mise à jour profil:', error);
      
      // En cas d'échec API, sauvegarder localement
      if (error.code === 'ERR_NETWORK' || error.response?.status >= 500) {
        const updatedUser = {
          ...user,
          ...formData,
          updatedAt: new Date().toISOString(),
          avatar: avatarPreview,
          pendingSync: true // Marquer pour synchronisation future
        };
        
        setUser(updatedUser);
        syncUserToLocalStorage(updatedUser);
        
        setIsEditing(false);
        alert('Profil sauvegardé localement. Synchronisation à la prochaine connexion.');
      } else {
        alert('Erreur lors de la mise à jour du profil: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Non disponible';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return 'bg-green-900 text-green-300';
      case 'processing': return 'bg-blue-900 text-blue-300';
      case 'shipped': return 'bg-purple-900 text-purple-300';
      case 'pending': return 'bg-yellow-900 text-yellow-300';
      default: return 'bg-gray-900 text-gray-300';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'delivered': return 'Livrée';
      case 'processing': return 'En traitement';
      case 'shipped': return 'Expédiée';
      case 'pending': return 'En attente';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-300">Chargement de votre profil...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-center bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-700">
          <h2 className="text-2xl font-bold text-white mb-4">Session expirée</h2>
          <p className="text-gray-400 mb-6">Veuillez vous reconnecter pour accéder à votre profil.</p>
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:scale-105 transition"
          >
            Se connecter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* En-tête avec statut connexion */}
        <div className="mb-8 text-center">
          <div className="flex justify-center items-center gap-4 mb-4">
            <h1 className="text-4xl font-bold text-white">Mon Compte</h1>
            {offlineMode && (
              <span className="px-3 py-1 bg-yellow-900 text-yellow-300 rounded-full text-sm font-semibold border border-yellow-800">
                Mode hors ligne
              </span>
            )}
          </div>
          <p className="text-gray-400">Gérez votre profil, vos commandes et vos préférences</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-1/4">
            <div className="bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 border border-gray-700">
              <div className="flex flex-col items-center mb-8">
                <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-gray-700 shadow-lg mb-4 group">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt={`${user.firstName} ${user.lastName}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center">
                      <User className="w-16 h-16 text-white" />
                    </div>
                  )}
                  
                  {isEditing && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <label className="cursor-pointer p-2 bg-blue-600 rounded-full hover:bg-blue-700 transition">
                        <Upload className="w-6 h-6 text-white" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  )}
                </div>
                
                <h2 className="text-2xl font-bold text-white">
                  {user.firstName} {user.lastName}
                </h2>
                <p className="text-gray-400">{user.email}</p>
                <div className="mt-2 px-4 py-1 bg-blue-900 text-blue-300 rounded-full text-sm font-semibold border border-blue-800">
                  {user.role === 'admin' ? 'Administrateur' : 'Membre'}
                </div>
                
                <div className="mt-4 text-sm text-gray-400">
                  <p>Membre depuis: {formatDate(user.createdAt)}</p>
                </div>
              </div>

              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'profile' ? 'bg-gray-700 text-blue-400 border border-gray-600' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`}
                >
                  <User className="w-5 h-5" />
                  <span>Mon profil</span>
                </button>
                
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'orders' ? 'bg-gray-700 text-blue-400 border border-gray-600' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`}
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span>Mes commandes</span>
                  {orders.length > 0 && (
                    <span className="ml-auto bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                      {orders.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('wishlist')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'wishlist' ? 'bg-gray-700 text-blue-400 border border-gray-600' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`}
                >
                  <Heart className="w-5 h-5" />
                  <span>Wishlist</span>
                  {user.wishlist?.length > 0 && (
                    <span className="ml-auto bg-pink-600 text-white text-xs px-2 py-1 rounded-full">
                      {user.wishlist.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('security')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'security' ? 'bg-gray-700 text-blue-400 border border-gray-600' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`}
                >
                  <Shield className="w-5 h-5" />
                  <span>Sécurité</span>
                </button>

                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'settings' ? 'bg-gray-700 text-blue-400 border border-gray-600' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`}
                >
                  <Settings className="w-5 h-5" />
                  <span>Paramètres</span>
                </button>
              </nav>

              <button
                onClick={handleLogout}
                className="w-full mt-8 flex items-center justify-center gap-3 px-4 py-3 bg-gradient-to-r from-red-700 to-red-800 text-white font-bold rounded-xl hover:scale-105 transition border border-red-600"
              >
                <LogOut className="w-5 h-5" />
                <span>Déconnexion</span>
              </button>
            </div>
            
            {/* Statistiques */}
            <div className="bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Statistiques</h3>
                <TrendingUp className="w-5 h-5 text-blue-400" />
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg hover:bg-gray-850 transition">
                  <div className="flex items-center gap-3">
                    <ShoppingBag className="w-5 h-5 text-blue-400" />
                    <span className="text-gray-300">Commandes</span>
                  </div>
                  <span className="text-2xl font-bold text-blue-400">{orders.length}</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg hover:bg-gray-850 transition">
                  <div className="flex items-center gap-3">
                    <Heart className="w-5 h-5 text-pink-400" />
                    <span className="text-gray-300">Wishlist</span>
                  </div>
                  <span className="text-2xl font-bold text-pink-400">{user.wishlist?.length || 0}</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg hover:bg-gray-850 transition">
                  <div className="flex items-center gap-3">
                    <ShoppingCart className="w-5 h-5 text-green-400" />
                    <span className="text-gray-300">Panier actuel</span>
                  </div>
                  <span className="text-xl font-bold text-green-400">
                    {(contextCart || []).length}
                  </span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg hover:bg-gray-850 transition">
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-green-400" />
                    <span className="text-gray-300">Total dépensé</span>
                  </div>
                  <span className="text-xl font-bold text-green-400">
                    {orders.reduce((sum, order) => sum + (order.total || 0), 0).toFixed(2)} DT
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Contenu principal */}
          <div className="lg:w-3/4">
            {activeTab === 'profile' && (
              <div className="bg-gray-800 rounded-2xl shadow-lg p-8 border border-gray-700">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                  <h2 className="text-2xl font-bold text-white">Informations personnelles</h2>
                  <div className="flex flex-wrap gap-3">
                    {offlineMode && (
                      <div className="px-3 py-1 bg-yellow-900 text-yellow-300 rounded-full text-sm font-semibold">
                        Données locales
                      </div>
                    )}
                    {isEditing ? (
                      <>
                        <button
                          onClick={handleSaveProfile}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition"
                        >
                          {offlineMode ? 'Sauvegarder localement' : 'Enregistrer'}
                        </button>
                        <button
                          onClick={() => {
                            setIsEditing(false);
                            initializeFormData(user);
                            setAvatarFile(null);
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition"
                        >
                          Annuler
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={handleEditToggle}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition"
                      >
                        <Edit className="w-4 h-4" />
                        Modifier
                      </button>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Formulaire d'édition */}
                    <div className="bg-gray-900 p-6 rounded-xl border border-gray-700">
                      <h3 className="text-lg font-semibold text-gray-200 mb-4">Informations personnelles</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-1">Prénom *</label>
                          <input
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-600 bg-gray-800 text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-1">Nom *</label>
                          <input
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-600 bg-gray-800 text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-gray-500" />
                            <input
                              type="email"
                              name="email"
                              value={formData.email}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-600 bg-gray-800 text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              disabled
                            />
                          </div>
                          <p className="text-xs text-gray-500 mt-1">L'email ne peut pas être modifié</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-1">Téléphone</label>
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-gray-500" />
                            <input
                              type="tel"
                              name="phone"
                              value={formData.phone}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-600 bg-gray-800 text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="+216 XX XXX XXX"
                              pattern="[+]?[0-9\s\-]+"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-900 p-6 rounded-xl border border-gray-700">
                      <h3 className="text-lg font-semibold text-gray-200 mb-4">Adresse</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-1">Adresse</label>
                          <input
                            type="text"
                            name="address.street"
                            value={formData.address?.street || ''}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-600 bg-gray-800 text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Numéro et rue"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Ville</label>
                            <input
                              type="text"
                              name="address.city"
                              value={formData.address?.city || ''}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-600 bg-gray-800 text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="Ville"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Code postal</label>
                            <input
                              type="text"
                              name="address.zipCode"
                              value={formData.address?.zipCode || ''}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-600 bg-gray-800 text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="Code postal"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-1">Pays</label>
                          <select
                            name="address.country"
                            value={formData.address?.country || 'Tunisie'}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-600 bg-gray-800 text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="Tunisie">Tunisie</option>
                            <option value="Algérie">Algérie</option>
                            <option value="Maroc">Maroc</option>
                            <option value="France">France</option>
                            <option value="Autre">Autre</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Affichage des informations */}
                    <div className="bg-gray-900 p-6 rounded-xl border border-gray-700">
                      <div className="flex items-center gap-3 mb-4">
                        <User className="w-6 h-6 text-blue-400" />
                        <h3 className="text-lg font-semibold text-gray-200">Informations personnelles</h3>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-gray-400">Prénom</p>
                          <p className="font-medium text-white">{user.firstName || 'Non renseigné'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-400">Nom</p>
                          <p className="font-medium text-white">{user.lastName || 'Non renseigné'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-400">Email</p>
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-gray-500" />
                            <p className="font-medium text-white">{user.email}</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-400">Téléphone</p>
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-gray-500" />
                            <p className="font-medium text-white">{user.phone || 'Non renseigné'}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-900 p-6 rounded-xl border border-gray-700">
                      <div className="flex items-center gap-3 mb-4">
                        <MapPin className="w-6 h-6 text-blue-400" />
                        <h3 className="text-lg font-semibold text-gray-200">Adresse</h3>
                      </div>
                      {user.address ? (
                        <div className="space-y-3">
                          <div>
                            <p className="text-sm text-gray-400">Adresse</p>
                            <p className="font-medium text-white">{user.address.street || 'Non renseigné'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-400">Ville</p>
                            <p className="font-medium text-white">{user.address.city || 'Non renseigné'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-400">Code postal</p>
                            <p className="font-medium text-white">{user.address.zipCode || 'Non renseigné'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-400">Pays</p>
                            <p className="font-medium text-white">{user.address.country || 'Non renseigné'}</p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-gray-500 italic">Aucune adresse enregistrée</p>
                      )}
                    </div>

                    <div className="bg-gray-900 p-6 rounded-xl border border-gray-700">
                      <div className="flex items-center gap-3 mb-4">
                        <Calendar className="w-6 h-6 text-blue-400" />
                        <h3 className="text-lg font-semibold text-gray-200">Informations du compte</h3>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-gray-400">Date d'inscription</p>
                          <p className="font-medium text-white">{formatDate(user.createdAt)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-400">Dernière mise à jour</p>
                          <p className="font-medium text-white">{formatDate(user.updatedAt)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-400">Statut</p>
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${user.isVerified ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                            <p className="font-medium text-white">
                              {user.isVerified ? 'Compte vérifié' : 'En attente de vérification'}
                            </p>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-400">Rôle</p>
                          <p className="font-medium text-white">{user.role === 'admin' ? 'Administrateur' : 'Utilisateur'}</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-900 p-6 rounded-xl border border-gray-700">
                      <div className="flex items-center gap-3 mb-4">
                        <ShoppingCart className="w-6 h-6 text-blue-400" />
                        <h3 className="text-lg font-semibold text-gray-200">Panier actuel</h3>
                      </div>
                      {contextCart && contextCart.length > 0 ? (
                        <div className="space-y-3">
                          <div className="text-center">
                            <p className="text-white font-medium">
                              {contextCart.length} article{contextCart.length > 1 ? 's' : ''} dans le panier
                            </p>
                            <button
                              onClick={() => navigate('/cart')}
                              className="mt-3 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                              Voir le panier
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <p className="text-gray-500 mb-3">Votre panier est vide</p>
                          <button
                            onClick={() => navigate('/shop')}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:scale-105 transition"
                          >
                            Découvrir la boutique
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="bg-gray-800 rounded-2xl shadow-lg p-8 border border-gray-700">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                  <h2 className="text-2xl font-bold text-white">Mes commandes</h2>
                  {offlineMode && (
                    <div className="px-3 py-1 bg-yellow-900 text-yellow-300 rounded-full text-sm font-semibold">
                      Données locales
                    </div>
                  )}
                </div>
                
                {orders.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingBag className="w-24 h-24 text-gray-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-400 mb-2">Aucune commande</h3>
                    <p className="text-gray-500 mb-6">Vous n'avez pas encore passé de commande.</p>
                    <button
                      onClick={() => navigate('/shop')}
                      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:scale-105 transition"
                    >
                      Découvrir la boutique
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {orders.map((order) => (
                      <div key={order._id || order.id} className="border border-gray-700 rounded-xl p-6 hover:border-blue-500 transition bg-gray-900">
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-white">Commande #{order.orderNumber || order.id}</h3>
                            <p className="text-gray-400 text-sm">{formatDate(order.createdAt || order.date)}</p>
                          </div>
                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mt-2 md:mt-0">
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
                              {getStatusText(order.status)}
                            </span>
                            <span className="text-xl font-bold text-white">{order.total?.toFixed(2) || '0.00'} DT</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          {order.items?.slice(0, 2).map((item, index) => (
                            <div key={index} className="flex items-center gap-4 p-3 bg-gray-800 rounded-lg">
                              <div className="min-w-16 h-16 bg-gray-700 rounded flex items-center justify-center">
                                <Package className="w-8 h-8 text-gray-400" />
                              </div>
                              <div>
                                <p className="font-medium text-white">{item.name}</p>
                                <p className="text-sm text-gray-400">{item.quantity} × {item.price?.toFixed(2) || '0.00'} DT</p>
                              </div>
                            </div>
                          ))}
                          {order.items && order.items.length > 2 && (
                            <div className="flex items-center justify-center p-3 bg-gray-800 rounded-lg">
                              <p className="text-gray-400">+ {order.items.length - 2} autres articles</p>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-4 border-t border-gray-700 gap-4">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 text-sm text-gray-400">
                            <div className="flex items-center gap-2">
                              <CreditCard className="w-4 h-4" />
                              <span>
                                {order.paymentMethod === 'card' ? 'Carte bancaire' : 
                                 order.paymentMethod === 'cash' ? 'Paiement à la livraison' : 
                                 order.paymentMethod === 'transfer' ? 'Virement bancaire' :
                                 'Non spécifié'}
                              </span>
                            </div>
                            {order.trackingNumber && (
                              <div className="flex items-center gap-2">
                                <Package className="w-4 h-4" />
                                <span>Suivi: {order.trackingNumber}</span>
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => navigate(`/tracking/${order._id || order.id}`)}
                            className="px-4 py-2 text-blue-400 hover:text-blue-300 font-medium hover:bg-blue-900/30 rounded-lg transition"
                          >
                            Voir les détails
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div className="bg-gray-800 rounded-2xl shadow-lg p-8 border border-gray-700">
                <h2 className="text-2xl font-bold text-white mb-6">Ma Wishlist</h2>
                {wishlist.length === 0 ? (
                  <div className="text-center py-12">
                    <Heart className="w-24 h-24 text-pink-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-400 mb-2">Votre wishlist est vide</h3>
                    <p className="text-gray-500 mb-6">Ajoutez des produits depuis leur fiche produit.</p>
                    <button onClick={() => navigate('/shop')} className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:scale-105 transition">
                      Voir la boutique
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {wishlist.map((product) => (
                      <div key={product._id} className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
                        <div className="h-40 bg-gray-800">
                          <img src={product.image || resolveImageUrl(product.images?.[0]?.url)} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="p-4">
                          <p className="font-medium text-white truncate mb-1">{product.name}</p>
                          <p className="text-purple-400 font-bold mb-3">{product.price?.toLocaleString()} DT</p>
                          <div className="flex gap-2">
                            <button onClick={() => handleMoveWishlistToCart(product)} className="flex-1 px-3 py-2 bg-blue-600/30 hover:bg-blue-600/50 rounded-lg text-sm transition">Ajouter au panier</button>
                            <button onClick={() => handleRemoveFromWishlist(product._id)} className="p-2 text-red-400 hover:text-red-300 transition"><Trash2 size={18} /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'security' && (
              <div className="bg-gray-800 rounded-2xl shadow-lg p-8 border border-gray-700 max-w-lg">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2"><Lock className="w-6 h-6" /> Changer le mot de passe</h2>
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Mot de passe actuel</label>
                    <input type="password" required value={passwordForm.currentPassword} onChange={(e) => setPasswordForm((f) => ({ ...f, currentPassword: e.target.value }))} className="w-full px-4 py-3 border border-gray-600 bg-gray-900 text-white rounded-xl focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Nouveau mot de passe</label>
                    <input type="password" required minLength={6} value={passwordForm.newPassword} onChange={(e) => setPasswordForm((f) => ({ ...f, newPassword: e.target.value }))} className="w-full px-4 py-3 border border-gray-600 bg-gray-900 text-white rounded-xl focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Confirmer le nouveau mot de passe</label>
                    <input type="password" required minLength={6} value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm((f) => ({ ...f, confirmPassword: e.target.value }))} className="w-full px-4 py-3 border border-gray-600 bg-gray-900 text-white rounded-xl focus:ring-2 focus:ring-blue-500" />
                  </div>
                  {passwordMessage.text && (
                    <p className={`text-sm ${passwordMessage.type === 'error' ? 'text-red-400' : 'text-green-400'}`}>{passwordMessage.text}</p>
                  )}
                  <button type="submit" className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition">
                    Mettre à jour le mot de passe
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="bg-gray-800 rounded-2xl shadow-lg p-8 border border-gray-700">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2"><MapPin className="w-6 h-6" /> Mes adresses</h2>
                  <button onClick={() => setShowAddressForm((s) => !s)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-xl hover:bg-blue-700 transition text-sm">
                    <Plus size={16} /> Ajouter
                  </button>
                </div>

                {showAddressForm && (
                  <form onSubmit={handleAddAddress} className="bg-gray-900 border border-gray-700 rounded-xl p-6 mb-6 grid sm:grid-cols-2 gap-4">
                    <input required placeholder="Libellé (ex: Domicile)" value={addressForm.label} onChange={(e) => setAddressForm((f) => ({ ...f, label: e.target.value }))} className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white" />
                    <input required placeholder="Nom complet" value={addressForm.fullName} onChange={(e) => setAddressForm((f) => ({ ...f, fullName: e.target.value }))} className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white" />
                    <input required placeholder="Téléphone" value={addressForm.phone} onChange={(e) => setAddressForm((f) => ({ ...f, phone: e.target.value }))} className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white" />
                    <input required placeholder="Ville" value={addressForm.city} onChange={(e) => setAddressForm((f) => ({ ...f, city: e.target.value }))} className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white" />
                    <input required placeholder="Adresse" value={addressForm.street} onChange={(e) => setAddressForm((f) => ({ ...f, street: e.target.value }))} className="sm:col-span-2 px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white" />
                    <input placeholder="Code postal" value={addressForm.zipCode} onChange={(e) => setAddressForm((f) => ({ ...f, zipCode: e.target.value }))} className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white" />
                    <div className="sm:col-span-2 flex gap-3">
                      <button type="submit" className="px-6 py-3 bg-green-600 rounded-xl font-medium hover:bg-green-700 transition">Enregistrer</button>
                      <button type="button" onClick={() => setShowAddressForm(false)} className="px-6 py-3 bg-gray-700 rounded-xl font-medium hover:bg-gray-600 transition">Annuler</button>
                    </div>
                  </form>
                )}

                {addresses.length === 0 ? (
                  <p className="text-gray-500 italic">Aucune adresse enregistrée.</p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <div key={addr._id} className="bg-gray-900 border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-medium text-white">{addr.label} {addr.isDefault && <span className="text-blue-400 text-xs ml-1">(principale)</span>}</p>
                          <button onClick={() => handleDeleteAddress(addr._id)} className="text-red-400 hover:text-red-300"><X size={16} /></button>
                        </div>
                        <p className="text-gray-400 text-sm">{addr.fullName} · {addr.phone}</p>
                        <p className="text-gray-400 text-sm">{addr.street}, {addr.city} {addr.zipCode}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InfoProfile;