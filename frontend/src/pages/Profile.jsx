import React, { useState, useEffect } from 'react';
import { 
  User, Mail, Phone, MapPin, Calendar, Edit, Save, 
  ShoppingBag, Heart, Settings, Package, CreditCard, 
  Bell, Lock, Globe, Upload, Shield, Gift, Star, 
  Award, Clock, Target, Activity, TrendingUp
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('info');
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: {
      street: '',
      city: '',
      zipCode: '',
      country: 'France'
    },
    birthdate: '',
    gender: '',
    height: '',
    weight: '',
    favoriteSports: []
  });

  // Charger les données utilisateur
  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || 'Mohamed',
        lastName: user.lastName || 'Neffati',
        email: user.email || 'neffatimohamed3@gmail.com',
        phone: user.phone || '+33 6 12 34 56 78',
        address: user.address || {
          street: '123 Avenue des Sports',
          city: 'Paris',
          zipCode: '75015',
          country: 'France'
        },
        birthdate: user.birthdate || '1990-05-15',
        gender: user.gender || 'male',
        height: user.height || '180',
        weight: user.weight || '75',
        favoriteSports: user.favoriteSports || ['Football', 'Running', 'Gym']
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => {
        const sports = [...prev.favoriteSports];
        if (checked) {
          sports.push(value);
        } else {
          const index = sports.indexOf(value);
          if (index > -1) {
            sports.splice(index, 1);
          }
        }
        return { ...prev, favoriteSports: sports };
      });
    } else if (name.startsWith('address.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      updateUser(formData);
      setEditMode(false);
      alert('✅ Profil mis à jour avec succès !');
    } catch (error) {
      alert('❌ Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  // Données de l'utilisateur SportZone
  const userData = {
    ...formData,
    memberSince: '2022-03-15',
    loyaltyPoints: 1250,
    level: 'Gold',
    orders: 8,
    totalSpent: 1560,
    wishlistItems: 12,
    lastActivity: '2024-01-20',
    achievements: ['Premier achat', 'Sportif régulier', 'Membre gold']
  };

  // Sports disponibles
  const sportsList = [
    'Football', 'Basketball', 'Running', 'Cyclisme', 'Natation', 
    'Gym', 'Tennis', 'Randonnée', 'Yoga', 'Escalade'
  ];

  // Statistiques du membre
  const memberStats = [
    { label: 'Points fidélité', value: userData.loyaltyPoints, icon: Star, color: 'yellow' },
    { label: 'Niveau', value: userData.level, icon: Award, color: 'amber' },
    { label: 'Commandes', value: userData.orders, icon: Package, color: 'blue' },
    { label: 'Total dépensé', value: `€${userData.totalSpent}`, icon: CreditCard, color: 'green' }
  ];

  // Activités récentes
  const recentActivities = [
    { action: 'Achat produit', item: 'Chaussures de running', date: '2024-01-20', points: 50 },
    { action: 'Avis laissé', item: 'Ballon de football', date: '2024-01-18', points: 25 },
    { action: 'Mise à jour profil', item: 'Informations personnelles', date: '2024-01-15', points: 10 },
    { action: 'Parrainage', item: 'Ami inscrit', date: '2024-01-10', points: 100 }
  ];

  // Objectifs sportifs
  const sportGoals = [
    { sport: 'Running', goal: '10km', progress: 75, target: 'Jan 2024' },
    { sport: 'Gym', goal: '3 séances/semaine', progress: 60, target: 'Fév 2024' },
    { sport: 'Natation', goal: '1km', progress: 40, target: 'Mars 2024' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête avec badge SportZone */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Mon Espace SportZone</h1>
              <p className="text-gray-600 mt-2">Gérez votre profil, vos commandes et vos préférences sportives</p>
            </div>
            <div className="flex items-center gap-3 bg-blue-50 text-blue-700 px-4 py-2 rounded-lg">
              <Award className="w-5 h-5" />
              <span className="font-semibold">Membre {userData.level}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              {/* Avatar */}
              <div className="text-center mb-6">
                <div className="relative w-32 h-32 mx-auto mb-4">
                  <div className="absolute inset-0 rounded-full border-4 border-blue-100"></div>
                  <div className="absolute inset-4 rounded-full overflow-hidden bg-blue-50 flex items-center justify-center">
                    <div className="text-4xl font-bold text-blue-600">
                      {(userData.firstName?.charAt(0) || 'M').toUpperCase()}
                    </div>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900">{userData.firstName} {userData.lastName}</h3>
                <p className="text-gray-500 text-sm">{userData.email}</p>
                <button className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium">
                  <Upload className="w-4 h-4 inline mr-1" />
                  Modifier la photo
                </button>
              </div>

              {/* Navigation sidebar */}
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab('info')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'info' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  <User className="w-5 h-5" />
                  <span className="font-medium">Informations personnelles</span>
                </button>
                
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'orders' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span className="font-medium">Mes commandes</span>
                  <span className="ml-auto bg-blue-100 text-blue-600 text-xs font-semibold px-2 py-1 rounded">
                    {userData.orders}
                  </span>
                </button>
                
                <button
                  onClick={() => setActiveTab('wishlist')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'wishlist' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  <Heart className="w-5 h-5" />
                  <span className="font-medium">Ma wishlist</span>
                  <span className="ml-auto bg-red-100 text-red-600 text-xs font-semibold px-2 py-1 rounded">
                    {userData.wishlistItems}
                  </span>
                </button>
                
                <button
                  onClick={() => setActiveTab('sports')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'sports' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  <Activity className="w-5 h-5" />
                  <span className="font-medium">Mes sports</span>
                </button>
                
                <button
                  onClick={() => setActiveTab('loyalty')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'loyalty' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  <Star className="w-5 h-5" />
                  <span className="font-medium">Fidélité</span>
                  <span className="ml-auto bg-yellow-100 text-yellow-600 text-xs font-semibold px-2 py-1 rounded">
                    {userData.loyaltyPoints} pts
                  </span>
                </button>
                
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === 'settings' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  <Settings className="w-5 h-5" />
                  <span className="font-medium">Paramètres</span>
                </button>
              </nav>
            </div>

            {/* Statistiques rapides */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h4 className="font-bold text-gray-900 mb-4">Statistiques</h4>
              <div className="space-y-4">
                {memberStats.map((stat, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-lg bg-${stat.color}-50 flex items-center justify-center`}>
                        <stat.icon className={`w-4 h-4 text-${stat.color}-600`} />
                      </div>
                      <span className="text-sm text-gray-600">{stat.label}</span>
                    </div>
                    <span className="font-bold text-gray-900">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Contenu principal */}
          <div className="lg:col-span-3">
            {/* Onglet: Informations personnelles */}
            {activeTab === 'info' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-900">Informations personnelles</h2>
                  <button
                    onClick={() => setEditMode(!editMode)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    {editMode ? <Save className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
                    {editMode ? 'Enregistrer' : 'Modifier'}
                  </button>
                </div>

                {editMode ? (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Section informations de base */}
                    <div className="border-b border-gray-200 pb-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations de base</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Prénom *</label>
                          <input
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
                          <input
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            required
                          />
                        </div>
                      </div>
                      
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          />
                        </div>
                      </div>
                      
                      <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Date de naissance</label>
                        <input
                          type="date"
                          name="birthdate"
                          value={formData.birthdate}
                          onChange={handleInputChange}
                          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                      </div>
                    </div>

                    {/* Section adresse */}
                    <div className="border-b border-gray-200 pb-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Adresse</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Rue et numéro</label>
                          <input
                            type="text"
                            name="address.street"
                            value={formData.address.street}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Ville</label>
                            <input
                              type="text"
                              name="address.city"
                              value={formData.address.city}
                              onChange={handleInputChange}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Code postal</label>
                            <input
                              type="text"
                              name="address.zipCode"
                              value={formData.address.zipCode}
                              onChange={handleInputChange}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Pays</label>
                            <input
                              type="text"
                              name="address.country"
                              value={formData.address.country}
                              onChange={handleInputChange}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Section physique */}
                    <div className="border-b border-gray-200 pb-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations physiques</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Genre</label>
                          <select
                            name="gender"
                            value={formData.gender}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          >
                            <option value="">Sélectionner</option>
                            <option value="male">Homme</option>
                            <option value="female">Femme</option>
                            <option value="other">Autre</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Taille (cm)</label>
                          <input
                            type="number"
                            name="height"
                            value={formData.height}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Poids (kg)</label>
                          <input
                            type="number"
                            name="weight"
                            value={formData.weight}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Boutons d'action */}
                    <div className="flex justify-end gap-4">
                      <button
                        type="button"
                        onClick={() => setEditMode(false)}
                        className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                      >
                        {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-8">
                    {/* Informations personnelles */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations personnelles</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InfoField label="Nom complet" value={`${userData.firstName} ${userData.lastName}`} icon={User} />
                        <InfoField label="Email" value={userData.email} icon={Mail} />
                        <InfoField label="Téléphone" value={userData.phone} icon={Phone} />
                        <InfoField 
                          label="Date de naissance" 
                          value={new Date(userData.birthdate).toLocaleDateString('fr-FR')} 
                          icon={Calendar} 
                        />
                      </div>
                    </div>

                    {/* Adresse */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Adresse</h3>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                          <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                          <div>
                            <p className="font-medium">{userData.address.street}</p>
                            <p className="text-gray-600">
                              {userData.address.zipCode} {userData.address.city}
                            </p>
                            <p className="text-gray-600">{userData.address.country}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Informations physiques */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations physiques</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <InfoField 
                          label="Genre" 
                          value={userData.gender === 'male' ? 'Homme' : userData.gender === 'female' ? 'Femme' : 'Autre'} 
                        />
                        <InfoField label="Taille" value={`${userData.height} cm`} />
                        <InfoField label="Poids" value={`${userData.weight} kg`} />
                      </div>
                    </div>

                    {/* Sports favoris */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Sports favoris</h3>
                      <div className="flex flex-wrap gap-2">
                        {userData.favoriteSports.map((sport, index) => (
                          <span key={index} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                            {sport}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Onglet: Mes commandes */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Mes commandes</h2>
                <div className="space-y-4">
                  {[1, 2, 3].map((order) => (
                    <div key={order} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-bold text-gray-900">Commande #DEC{1000 + order}</p>
                          <p className="text-sm text-gray-500">Passée le 15/01/2024</p>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                          Livrée
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-16 h-16 bg-gray-100 rounded-lg"></div>
                          <div>
                            <p className="font-medium">Produit sportif</p>
                            <p className="text-sm text-gray-500">Quantité: 1</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-900">€89.99</p>
                          <button className="text-blue-600 text-sm font-medium hover:text-blue-700">
                            Voir les détails
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Onglet: Mes sports */}
            {activeTab === 'sports' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Mes sports et objectifs</h2>
                
                {/* Sports favoris */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Sports favoris</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {sportsList.map((sport) => (
                      <label key={sport} className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition cursor-pointer">
                        <input
                          type="checkbox"
                          value={sport}
                          checked={formData.favoriteSports.includes(sport)}
                          onChange={handleInputChange}
                          className="mr-3"
                        />
                        <span className="font-medium">{sport}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Objectifs sportifs */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Mes objectifs</h3>
                  <div className="space-y-4">
                    {sportGoals.map((goal, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-center mb-2">
                          <div className="flex items-center gap-2">
                            <Target className="w-5 h-5 text-blue-600" />
                            <span className="font-bold">{goal.sport}</span>
                          </div>
                          <span className="text-sm text-gray-500">Objectif: {goal.target}</span>
                        </div>
                        <div className="mb-2">
                          <p className="text-gray-700 mb-1">{goal.goal}</p>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-500 h-2 rounded-full"
                              style={{ width: `${goal.progress}%` }}
                            ></div>
                          </div>
                        </div>
                        <div className="flex justify-between text-sm text-gray-500">
                          <span>Progression</span>
                          <span>{goal.progress}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommandations */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommandations pour vous</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border border-gray-200 rounded-lg p-4 text-center">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <ShoppingBag className="w-6 h-6 text-blue-600" />
                      </div>
                      <p className="font-medium mb-2">Équipement running</p>
                      <p className="text-sm text-gray-500 mb-3">Chaussures adaptées à vos besoins</p>
                      <button className="text-blue-600 text-sm font-medium">Découvrir</button>
                    </div>
                    
                    <div className="border border-gray-200 rounded-lg p-4 text-center">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Activity className="w-6 h-6 text-green-600" />
                      </div>
                      <p className="font-medium mb-2">Programme d'entraînement</p>
                      <p className="text-sm text-gray-500 mb-3">Personnalisé pour vos objectifs</p>
                      <button className="text-blue-600 text-sm font-medium">Voir le programme</button>
                    </div>
                    
                    <div className="border border-gray-200 rounded-lg p-4 text-center">
                      <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Gift className="w-6 h-6 text-purple-600" />
                      </div>
                      <p className="font-medium mb-2">Offre spéciale</p>
                      <p className="text-sm text-gray-500 mb-3">-20% sur l'équipement de gym</p>
                      <button className="text-blue-600 text-sm font-medium">Profiter de l'offre</button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Onglet: Fidélité */}
            {activeTab === 'loyalty' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Programme fidélité SportZone</h2>
                
                {/* Points et niveau */}
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-6 mb-8">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Star className="w-6 h-6 text-yellow-500" />
                        <span className="text-3xl font-bold text-gray-900">{userData.loyaltyPoints}</span>
                      </div>
                      <p className="text-gray-600">Points fidélité</p>
                    </div>
                    
                    <div className="text-center">
                      <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Award className="w-8 h-8 text-white" />
                      </div>
                      <p className="font-bold text-gray-900">Niveau {userData.level}</p>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900 mb-2">8</div>
                      <p className="text-gray-600">Commandes</p>
                    </div>
                  </div>
                  
                  {/* Barre de progression */}
                  <div className="mt-6">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>Silver (500 pts)</span>
                      <span>Gold (1000 pts)</span>
                      <span>Platinum (2000 pts)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="bg-gradient-to-r from-yellow-400 to-amber-500 h-3 rounded-full"
                        style={{ width: `${Math.min((userData.loyaltyPoints / 2000) * 100, 100)}%` }}
                      ></div>
                    </div>
                    <div className="text-right mt-2">
                      <span className="text-sm text-gray-500">
                        {2000 - userData.loyaltyPoints} points pour atteindre Platinum
                      </span>
                    </div>
                  </div>
                </div>

                {/* Avantages */}
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Vos avantages {userData.level}</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mb-3">
                      <Gift className="w-5 h-5 text-green-600" />
                    </div>
                    <p className="font-medium mb-2">Offres exclusives</p>
                    <p className="text-sm text-gray-500">Accès à des promotions réservées</p>
                  </div>
                  
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                      <Clock className="w-5 h-5 text-blue-600" />
                    </div>
                    <p className="font-medium mb-2">Livraison prioritaire</p>
                    <p className="text-sm text-gray-500">Livraison express gratuite</p>
                  </div>
                  
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mb-3">
                      <Shield className="w-5 h-5 text-purple-600" />
                    </div>
                    <p className="font-medium mb-2">Retours étendus</p>
                    <p className="text-sm text-gray-500">60 jours pour retourner vos achats</p>
                  </div>
                </div>

                {/* Activités récentes */}
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Activités récentes</h3>
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center">
                          <TrendingUp className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">{activity.action}</p>
                          <p className="text-sm text-gray-500">{activity.item}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">{activity.date}</p>
                        <p className="text-yellow-600 font-medium">+{activity.points} pts</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Composant pour afficher les informations
const InfoField = ({ label, value, icon: Icon }) => (
  <div className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg">
    {Icon && (
      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
        <Icon className="w-5 h-5 text-gray-600" />
      </div>
    )}
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  </div>
);

export default Profile;