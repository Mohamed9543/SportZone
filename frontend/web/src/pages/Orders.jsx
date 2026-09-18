import React, { useState, useEffect } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Sidebar from '../components/Sidebar';
import { 
import { API_BASE_URL } from '../services/api';
  Package, 
  CheckCircle, 
  XCircle, 
  Clock, 
  User, 
  Phone, 
  MapPin, 
  DollarSign, 
  ShoppingBag, 
  RefreshCw,
  Truck,
  CreditCard,
  Calendar,
  Mail,
  Home,
  Globe
} from 'lucide-react';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [updatingStatus, setUpdatingStatus] = useState({});
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    processing: 0,
    delivered: 0,
    cancelled: 0,
    revenue: 0,
    averageOrder: 0
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      console.log('🔄 Chargement des VRAIES commandes depuis le backend...');
      
      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        method: 'GET',
        headers: { 
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });
      
      console.log('📥 Statut de la réponse:', response.status);
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('📊 Réponse du serveur:', data);
      
      if (data.success && data.orders) {
        console.log(`✅ ${data.orders.length} VRAIES commandes reçues du serveur`);
        
        // Formater les dates
        const formattedOrders = data.orders.map(order => {
          const date = new Date(order.createdAt || order.date);
          const formattedDate = date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
          
          const updatedDate = order.updatedAt ? new Date(order.updatedAt) : date;
          const formattedUpdatedDate = updatedDate.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
          
          return {
            ...order,
            id: order._id || order.id,
            date: formattedDate,
            fullDate: order.createdAt || order.date,
            updatedDate: formattedUpdatedDate,
            fullUpdatedDate: order.updatedAt,
            customer: order.customer || 'Client',
            phone: order.phone || '+216 00 000 000',
            address: order.address || order.shippingAddress?.address || 'Adresse non spécifiée',
            city: order.city || order.shippingAddress?.city || '',
            postalCode: order.postalCode || order.shippingAddress?.postalCode || '',
            country: order.shippingAddress?.country || 'Tunisia',
            total: order.totalPrice || order.total || 0,
            products: order.products || [],
            paymentMethod: order.paymentMethod || 'cash',
            isPaid: order.isPaid || false,
            isDelivered: order.isDelivered || false
          };
        });
        
        console.log(`📈 ${formattedOrders.length} commandes formatées chargées`);
        setOrders(formattedOrders);
        
        // Calculer les statistiques
        calculateStats(formattedOrders);
        
      } else {
        console.error('❌ Format de données invalide:', data);
        throw new Error(data.error || 'Format de données invalide');
      }
    } catch (error) {
      console.error('❌ Erreur chargement commandes:', error.message);
      toast.error(`Impossible de charger les commandes: ${error.message}`, {
        position: "top-right",
        autoClose: 5000
      });
      
      // Fallback aux données de démonstration
      const demoOrders = getDemoOrders();
      setOrders(demoOrders);
      calculateStats(demoOrders);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (ordersList) => {
    const stats = {
      total: ordersList.length,
      pending: ordersList.filter(o => o.status === 'pending').length,
      processing: ordersList.filter(o => o.status === 'processing').length,
      delivered: ordersList.filter(o => o.status === 'delivered').length,
      cancelled: ordersList.filter(o => o.status === 'cancelled').length,
      revenue: ordersList.filter(o => o.status === 'delivered').reduce((sum, o) => sum + (o.total || o.totalPrice || 0), 0),
      averageOrder: ordersList.length > 0 ? 
        Math.round(ordersList.reduce((sum, o) => sum + (o.total || o.totalPrice || 0), 0) / ordersList.length) : 0
    };
    
    setStats(stats);
    console.log('📊 Statistiques calculées:', stats);
  };

  const getDemoOrders = () => {
    return [
      {
        id: '1',
        customer: 'Mohamed Ali',
        phone: '+216 12 345 678',
        address: 'Rue Habib Bourguiba',
        city: 'Tunis',
        postalCode: '1000',
        products: [
          { name: 'Haltères 10kg', price: 150, quantity: 1, image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&auto=format&fit=crop' },
          { name: 'Ballon Football', price: 80, quantity: 2, image: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=400&auto=format&fit=crop' }
        ],
        total: 310,
        status: 'pending',
        paymentMethod: 'cash',
        date: '15/01/2024 10:30',
        isPaid: false,
        isDelivered: false
      },
      {
        id: '2',
        customer: 'Salma Ben Ahmed',
        phone: '+216 98 765 432',
        address: 'Avenue de la République',
        city: 'Sousse',
        postalCode: '4000',
        products: [
          { name: 'Lunettes Natation', price: 45, quantity: 1, image: 'https://images.unsplash.com/photo-1560090995-01632a28895b?w=400&auto=format&fit=crop' },
          { name: 'Combinaison', price: 120, quantity: 1, image: 'https://images.unsplash.com/photo-1542103749-8ef59b94f47e?w=400&auto=format&fit=crop' }
        ],
        total: 165,
        status: 'delivered',
        paymentMethod: 'credit_card',
        date: '14/01/2024 14:20',
        isPaid: true,
        isDelivered: true
      }
    ];
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30';
      case 'processing': return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
      case 'delivered': return 'bg-green-500/20 text-green-400 border border-green-500/30';
      case 'cancelled': return 'bg-red-500/20 text-red-400 border border-red-500/30';
      case 'paid': return 'bg-purple-500/20 text-purple-400 border border-purple-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock size={14} />;
      case 'processing': return <Package size={14} />;
      case 'delivered': return <CheckCircle size={14} />;
      case 'cancelled': return <XCircle size={14} />;
      case 'paid': return <CreditCard size={14} />;
      default: return null;
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending': return 'En Attente';
      case 'processing': return 'En Traitement';
      case 'delivered': return 'Livrée';
      case 'cancelled': return 'Annulée';
      case 'paid': return 'Payée';
      default: return status;
    }
  };

  const getPaymentMethodLabel = (method) => {
    switch (method) {
      case 'cash': return 'Espèces';
      case 'credit_card': return 'Carte Bancaire';
      case 'paypal': return 'PayPal';
      case 'bank_transfer': return 'Virement Bancaire';
      default: return method;
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingStatus(prev => ({ ...prev, [orderId]: true }));
      
      console.log(`🔄 Mise à jour du statut de la commande #${orderId} à: ${newStatus}`);
      
      const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Mettre à jour l'état local
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order.id === orderId ? { 
              ...order, 
              status: newStatus,
              isDelivered: newStatus === 'delivered',
              isPaid: newStatus === 'paid'
            } : order
          )
        );
        
        // Recalculer les statistiques
        calculateStats(orders.map(order => 
          order.id === orderId ? { ...order, status: newStatus } : order
        ));
        
        toast.success(`Commande #${orderId.substring(0, 8)}... mise à jour: ${getStatusLabel(newStatus)}`, {
          position: "top-right",
          autoClose: 3000
        });
      } else {
        throw new Error(data.error || 'Échec de la mise à jour');
      }
    } catch (error) {
      console.error('❌ Erreur mise à jour statut:', error);
      toast.error(`Erreur: ${error.message}`, {
        position: "top-right",
        autoClose: 5000
      });
    } finally {
      setUpdatingStatus(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const filteredOrders = selectedStatus === 'all' 
    ? orders 
    : orders.filter(order => order.status === selectedStatus);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-TN', {
      style: 'currency',
      currency: 'TND'
    }).format(price);
  };

  if (loading) {
    return (
      <>
        <Sidebar />
        <div className="ml-64 lg:ml-72 p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-6"></div>
                <h2 className="text-2xl font-bold text-white">Chargement des commandes...</h2>
                <p className="text-gray-400 mt-2">Récupération des données depuis le serveur</p>
                <div className="mt-4 text-sm text-gray-500">
                  Connexion à: http://localhost:5001/api/orders
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <ToastContainer position="top-right" theme="dark" />
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-950">
        <Sidebar />
        
        <div className="ml-64 lg:ml-72 p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header avec statistiques */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                    <ShoppingBag className="w-8 h-8 text-blue-400" />
                    Commandes Réelles
                  </h1>
                  <p className="text-gray-400 text-lg">
                    {orders.length} commande{orders.length !== 1 ? 's' : ''} chargée{orders.length !== 1 ? 's' : ''} depuis la base de données
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      window.open(`${API_BASE_URL}/api/orders`, '_blank');
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-gray-700 to-gray-800 text-white rounded-xl font-medium hover:from-gray-800 hover:to-gray-900 transition-all flex items-center gap-2"
                  >
                    <Globe size={16} />
                    Voir API
                  </button>
                  
                  <button
                    onClick={fetchOrders}
                    disabled={loading}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium hover:from-blue-700 hover:to-purple-700 transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    Actualiser
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mt-8">
                {/* Carte Total Commandes */}
                <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-blue-500/10 rounded-2xl p-5 shadow-xl hover:border-blue-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl">
                      <ShoppingBag className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Total Commandes</p>
                      <p className="text-2xl font-bold text-white">{stats.total}</p>
                    </div>
                  </div>
                </div>
                
                {/* Carte En Attente */}
                <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-yellow-500/10 rounded-2xl p-5 shadow-xl hover:border-yellow-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-xl">
                      <Clock className="w-6 h-6 text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">En Attente</p>
                      <p className="text-2xl font-bold text-white">{stats.pending}</p>
                    </div>
                  </div>
                </div>
                
                {/* Carte En Traitement */}
                <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-blue-500/10 rounded-2xl p-5 shadow-xl hover:border-blue-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl">
                      <Package className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">En Traitement</p>
                      <p className="text-2xl font-bold text-white">{stats.processing}</p>
                    </div>
                  </div>
                </div>
                
                {/* Carte Livrées */}
                <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-green-500/10 rounded-2xl p-5 shadow-xl hover:border-green-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl">
                      <CheckCircle className="w-6 h-6 text-green-400" />
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Livrées</p>
                      <p className="text-2xl font-bold text-white">{stats.delivered}</p>
                    </div>
                  </div>
                </div>
                
                {/* Carte Revenu */}
                <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-purple-500/10 rounded-2xl p-5 shadow-xl hover:border-purple-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl">
                      <DollarSign className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Revenu Total</p>
                      <p className="text-2xl font-bold text-white">{formatPrice(stats.revenue)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Filtres */}
            <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-blue-500/10 rounded-2xl shadow-xl p-6 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  Filtrer les Commandes
                </h2>
                <div className="text-gray-400 text-sm">
                  {filteredOrders.length} commande{filteredOrders.length !== 1 ? 's' : ''} trouvée{filteredOrders.length !== 1 ? 's' : ''}
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setSelectedStatus('all')}
                  className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${selectedStatus === 'all' 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' 
                    : 'bg-gray-800/60 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700'}`}
                >
                  <ShoppingBag size={16} />
                  Toutes ({stats.total})
                </button>
                <button
                  onClick={() => setSelectedStatus('pending')}
                  className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${selectedStatus === 'pending' 
                    ? 'bg-gradient-to-r from-yellow-600 to-orange-600 text-white shadow-lg' 
                    : 'bg-gray-800/60 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700'}`}
                >
                  <Clock size={16} />
                  En Attente ({stats.pending})
                </button>
                <button
                  onClick={() => setSelectedStatus('processing')}
                  className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${selectedStatus === 'processing' 
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg' 
                    : 'bg-gray-800/60 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700'}`}
                >
                  <Package size={16} />
                  En Traitement ({stats.processing})
                </button>
                <button
                  onClick={() => setSelectedStatus('delivered')}
                  className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${selectedStatus === 'delivered' 
                    ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg' 
                    : 'bg-gray-800/60 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700'}`}
                >
                  <CheckCircle size={16} />
                  Livrées ({stats.delivered})
                </button>
                <button
                  onClick={() => setSelectedStatus('cancelled')}
                  className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${selectedStatus === 'cancelled' 
                    ? 'bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-lg' 
                    : 'bg-gray-800/60 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700'}`}
                >
                  <XCircle size={16} />
                  Annulées ({stats.cancelled})
                </button>
              </div>
            </div>

            {/* Liste des commandes */}
            <div className="space-y-6">
              {filteredOrders.map((order) => (
                <div key={order.id} className="backdrop-blur-xl bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-blue-500/10 rounded-2xl shadow-xl p-6 hover:border-blue-500/30 transition-all group">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition">
                          Commande #{order.id.substring(0, 12)}...
                        </h3>
                        <span className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 ${getStatusColor(order.status)}`}>
                          {getStatusIcon(order.status)} 
                          <span className="capitalize">{getStatusLabel(order.status)}</span>
                        </span>
                        {order.isPaid && (
                          <span className="px-3 py-1.5 rounded-lg text-sm font-medium bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center gap-1.5">
                            <CreditCard size={14} />
                            Payée
                          </span>
                        )}
                        {order.isDelivered && (
                          <span className="px-3 py-1.5 rounded-lg text-sm font-medium bg-green-500/20 text-green-400 border border-green-500/30 flex items-center gap-1.5">
                            <Truck size={14} />
                            Livrée
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        <div className="flex items-center gap-1">
                          <Calendar size={14} />
                          <span>Créée: {order.date}</span>
                        </div>
                        {order.updatedDate && (
                          <div className="flex items-center gap-1">
                            <RefreshCw size={14} />
                            <span>Mise à jour: {order.updatedDate}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                        {formatPrice(order.total)}
                      </p>
                      <p className="text-gray-400 text-sm">Montant Total</p>
                      <div className="mt-2 text-sm text-gray-400">
                        <span className="px-2 py-1 bg-gray-800/60 rounded">
                          {getPaymentMethodLabel(order.paymentMethod)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                    {/* Informations client */}
                    <div className="space-y-4">
                      <h4 className="text-white font-medium flex items-center gap-2 text-lg">
                        <User className="w-5 h-5 text-blue-400" /> 
                        Informations Client
                      </h4>
                      <div className="space-y-3 p-4 bg-gray-900/50 rounded-xl border border-gray-700">
                        <div>
                          <p className="text-gray-400 text-sm">Nom</p>
                          <p className="text-white font-medium">{order.customer}</p>
                        </div>
                        <div>
                          <p className="text-gray-400 text-sm">Téléphone</p>
                          <p className="text-white flex items-center gap-2">
                            <Phone size={14} className="text-blue-400" /> 
                            {order.phone}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400 text-sm">Adresse</p>
                          <p className="text-white flex items-start gap-2">
                            <MapPin size={14} className="text-blue-400 mt-0.5 flex-shrink-0" /> 
                            <span>
                              {order.address}<br/>
                              {order.city && `${order.city}, `}
                              {order.postalCode && `${order.postalCode}`}<br/>
                              {order.country && order.country}
                            </span>
                          </p>
                        </div>
                        {order.user?.email && (
                          <div>
                            <p className="text-gray-400 text-sm">Email</p>
                            <p className="text-white flex items-center gap-2">
                              <Mail size={14} className="text-blue-400" /> 
                              {order.user.email}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Produits commandés */}
                    <div className="lg:col-span-2">
                      <h4 className="text-white font-medium flex items-center gap-2 text-lg mb-4">
                        <Package className="w-5 h-5 text-blue-400" /> 
                        Produits Commandés ({order.products.length})
                      </h4>
                      <div className="space-y-3">
                        {order.products.map((product, idx) => (
                          <div key={idx} className="flex items-center justify-between p-4 bg-gray-900/50 rounded-xl border border-gray-700 hover:border-blue-500/30 transition">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-gray-800 to-black rounded-lg flex items-center justify-center overflow-hidden">
                                {product.image ? (
                                  <img 
                                    src={product.image} 
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <Package className="w-6 h-6 text-gray-400" />
                                )}
                              </div>
                              <div>
                                <p className="text-white font-medium">{product.name}</p>
                                <p className="text-gray-400 text-sm">
                                  Quantité: {product.quantity} × {formatPrice(product.price)}
                                </p>
                                <p className="text-gray-400 text-xs mt-1">
                                  ID: {product._id || 'N/A'}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-white font-bold">
                                {formatPrice(product.price * (product.quantity || 1))}
                              </p>
                              <p className="text-gray-400 text-sm">Sous-total</p>
                            </div>
                          </div>
                        ))}
                        <div className="flex justify-between items-center pt-4 border-t border-gray-700">
                          <div className="text-gray-400">
                            Total produits: {order.products.length}
                          </div>
                          <div className="text-right">
                            <p className="text-white font-medium text-lg">
                              Total: {formatPrice(order.total)}
                            </p>
                            <p className="text-gray-400 text-sm">TTC</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between pt-6 border-t border-gray-700 gap-4">
                    <div className="text-gray-400 text-sm">
                      <span className="text-white font-mono">ID: {order.id}</span>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        disabled={updatingStatus[order.id]}
                        className="px-4 py-3 rounded-xl bg-gray-900/60 border border-gray-600 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 focus:outline-none transition-all disabled:opacity-50"
                      >
                        <option value="pending" className="bg-gray-800">En Attente</option>
                        <option value="processing" className="bg-gray-800">En Traitement</option>
                        <option value="delivered" className="bg-gray-800">Livrée</option>
                        <option value="cancelled" className="bg-gray-800">Annulée</option>
                        <option value="paid" className="bg-gray-800">Payée</option>
                      </select>
                      
                      <button
                        onClick={() => {
                          toast.info(`Facture générée pour la commande #${order.id.substring(0, 8)}...`, {
                            position: "top-right",
                            autoClose: 3000
                          });
                        }}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105"
                      >
                        Générer Facture
                      </button>
                      
                      <button
                        onClick={() => {
                          toast.info(`Suivi activé pour la commande #${order.id.substring(0, 8)}...`, {
                            position: "top-right",
                            autoClose: 3000
                          });
                        }}
                        className="px-6 py-3 rounded-xl bg-gray-800/60 text-white font-medium hover:bg-gray-800 transition-all border border-gray-700"
                      >
                        Suivre Commande
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Aucune commande */}
            {filteredOrders.length === 0 && (
              <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-blue-500/10 rounded-2xl shadow-xl p-12 text-center">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-blue-500/10 to-purple-500/10 flex items-center justify-center border border-blue-500/20">
                  <Package size={40} className="text-blue-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Aucune Commande Trouvée</h3>
                <p className="text-gray-400 max-w-md mx-auto mb-8">
                  {selectedStatus === 'all' 
                    ? 'Aucune commande n\'a été créée pour le moment. Les commandes apparaîtront ici lorsqu\'elles seront créées via le site.'
                    : `Aucune commande avec le statut "${getStatusLabel(selectedStatus)}" n'a été trouvée.`
                  }
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={() => setSelectedStatus('all')}
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105"
                  >
                    Voir Toutes les Commandes
                  </button>
                  <button
                    onClick={fetchOrders}
                    className="px-8 py-3 bg-gray-800/60 text-white font-bold rounded-xl hover:bg-gray-800 transition-all border border-gray-700"
                  >
                    Actualiser
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}