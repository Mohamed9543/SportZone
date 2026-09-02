// src/pages/Orders.jsx
import React, { useState, useEffect } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { 
  Package, CheckCircle, XCircle, Clock, 
  User, Phone, MapPin, DollarSign, 
  ShoppingBag, TrendingUp, Mail, Map, Hash 
} from 'lucide-react';
import api from '../services/api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    processing: 0,
    delivered: 0,
    cancelled: 0,
    revenue: 0,
    averageOrder: 0
  });

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Fonction pour obtenir le nom du statut en français
  const getStatusText = (status) => {
    const statusMap = {
      'pending': 'En Attente',
      'processing': 'En Traitement',
      'delivered': 'Livrée',
      'cancelled': 'Annulée',
      'shipped': 'Expédiée'
    };
    return statusMap[status] || status;
  };

  // Fonction pour obtenir la couleur du statut
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30';
      case 'processing': return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
      case 'delivered': return 'bg-green-500/20 text-green-400 border border-green-500/30';
      case 'shipped': return 'bg-purple-500/20 text-purple-400 border border-purple-500/30';
      case 'cancelled': return 'bg-red-500/20 text-red-400 border border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
    }
  };

  // Fonction pour obtenir l'icône du statut
  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock size={14} />;
      case 'processing': return <Package size={14} />;
      case 'delivered': return <CheckCircle size={14} />;
      case 'shipped': return <Package size={14} />;
      case 'cancelled': return <XCircle size={14} />;
      default: return null;
    }
  };

  // Charger les commandes depuis l'API
  const fetchOrders = async () => {
    try {
      setLoading(true);
      console.log('📡 Chargement des commandes depuis l\'API...');
      
      const response = await api.get('/orders');
      
      if (response.data.success) {
        const ordersData = response.data.orders || [];
        console.log(`✅ ${ordersData.length} commandes chargées depuis l'API`);
        
        // Formater les commandes pour l'affichage
        const formattedOrders = ordersData.map(order => ({
          id: order._id || order.id,
          orderNumber: order.orderNumber || `CMD-${order._id?.slice(-6) || 'N/A'}`,
          customer: order.customer || order.user?.name || order.user?.email || 'Client',
          email: order.email || order.user?.email || 'Non spécifié',
          phone: order.phone || order.shippingAddress?.phone || 'Non spécifié',
          address: order.address || 
                   order.shippingAddress?.address || 
                   `${order.shippingAddress?.street || ''}, ${order.shippingAddress?.city || ''}` || 
                   'Adresse non spécifiée',
          city: order.city || order.shippingAddress?.city || '',
          postalCode: order.postalCode || order.shippingAddress?.postalCode || '',
          country: order.country || order.shippingAddress?.country || 'Tunisia',
          products: order.products || order.items || [],
          total: order.totalPrice || order.total || 0,
          subtotal: order.itemsPrice || 0,
          tax: order.taxPrice || 0,
          shipping: order.shippingPrice || 0,
          status: order.status || 'pending',
          paymentMethod: order.paymentMethod || 'cash',
          paymentStatus: order.paymentStatus || 'pending',
          createdAt: order.createdAt || new Date().toISOString(),
          updatedAt: order.updatedAt || new Date().toISOString(),
          isPaid: order.isPaid || false,
          isDelivered: order.isDelivered || false,
          notes: order.notes || ''
        }));
        
        setOrders(formattedOrders);
        calculateStats(formattedOrders);
        
      } else {
        console.error('❌ Erreur API:', response.data.error);
        toast.error('Erreur lors du chargement des commandes');
      }
    } catch (error) {
      console.error('❌ Erreur de connexion à l\'API:', error);
      if (error.response?.status === 403) {
        toast.error("Accès refusé : votre compte n'a pas les droits administrateur.");
      } else {
        toast.error('Impossible de se connecter au serveur. Vérifiez que le backend est en cours d\'exécution.');
      }
      setOrders([]);
      calculateStats([]);
    } finally {
      setLoading(false);
    }
  };

  // Calculer les statistiques
  const calculateStats = (ordersList) => {
    const total = ordersList.length;
    const pending = ordersList.filter(o => o.status === 'pending').length;
    const processing = ordersList.filter(o => o.status === 'processing').length;
    const delivered = ordersList.filter(o => o.status === 'delivered').length;
    const cancelled = ordersList.filter(o => o.status === 'cancelled').length;
    const revenue = ordersList.filter(o => o.status === 'delivered').reduce((sum, o) => sum + o.total, 0);
    const averageOrder = total > 0 ? Math.round(ordersList.reduce((sum, o) => sum + o.total, 0) / total) : 0;
    
    setStats({
      total,
      pending,
      processing,
      delivered,
      cancelled,
      revenue,
      averageOrder
    });
  };

  // Mettre à jour le statut d'une commande
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      console.log(`🔄 Mise à jour du statut de la commande ${orderId} à: ${newStatus}`);
      
      const response = await api.put(`/orders/${orderId}/status`, {
        status: newStatus
      });
      
      if (response.data.success) {
        // Mettre à jour l'état local
        setOrders(orders.map(order => 
          order.id === orderId ? { ...order, status: newStatus } : order
        ));
        
        toast.success(`Statut de la commande #${orderId} mis à jour: ${getStatusText(newStatus)}`, {
          position: "top-right",
          autoClose: 3000
        });
        
        // Recalculer les stats
        calculateStats(orders.map(order => 
          order.id === orderId ? { ...order, status: newStatus } : order
        ));
      } else {
        toast.error('Erreur lors de la mise à jour du statut');
      }
    } catch (error) {
      console.error('❌ Erreur mise à jour statut:', error);
      toast.error('Erreur de connexion au serveur');
    }
  };

  // Générer une facture : ouvre une facture HTML imprimable (PDF via "Enregistrer en PDF" du navigateur)
  const handleGenerateInvoice = (order) => {
    const invoiceWindow = window.open('', '_blank');
    if (!invoiceWindow) {
      toast.error("Impossible d'ouvrir la facture : autorisez les pop-ups pour ce site.");
      return;
    }

    const products = Array.isArray(order.products) ? order.products : [];
    const rows = products.map((p) => `
      <tr>
        <td>${p.name || 'Produit sans nom'}</td>
        <td style="text-align:center">${p.quantity || 1}</td>
        <td style="text-align:right">${(p.price || 0).toFixed(2)} DT</td>
        <td style="text-align:right">${((p.price || 0) * (p.quantity || 1)).toFixed(2)} DT</td>
      </tr>
    `).join('');

    invoiceWindow.document.write(`
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8" />
        <title>Facture ${order.orderNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #111; padding: 40px; max-width: 800px; margin: 0 auto; }
          h1 { color: #4f46e5; margin-bottom: 0; }
          .subtitle { color: #666; margin-top: 4px; }
          .grid { display: flex; justify-content: space-between; margin: 32px 0; }
          .grid div { max-width: 45%; }
          h3 { margin-bottom: 4px; }
          table { width: 100%; border-collapse: collapse; margin-top: 24px; }
          th, td { padding: 10px; border-bottom: 1px solid #ddd; }
          th { text-align: left; background: #f3f4f6; }
          .totals { margin-top: 24px; text-align: right; }
          .totals p { margin: 4px 0; }
          .total-final { font-size: 1.3em; font-weight: bold; color: #4f46e5; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <h1>SportZone</h1>
        <p class="subtitle">Facture — Commande ${order.orderNumber}</p>

        <div class="grid">
          <div>
            <h3>Facturé à</h3>
            <p>${order.customer}<br/>
            ${order.email}<br/>
            ${order.phone}<br/>
            ${order.address}${order.city ? `, ${order.city}` : ''}${order.postalCode ? ` ${order.postalCode}` : ''}<br/>
            ${order.country || ''}</p>
          </div>
          <div>
            <h3>Détails</h3>
            <p>Date : ${formatDate(order.createdAt)}<br/>
            Statut : ${getStatusText(order.status)}<br/>
            Paiement : ${order.paymentMethod === 'cash' ? 'Espèces' : order.paymentMethod === 'card' ? 'Carte' : order.paymentMethod === 'bank_transfer' ? 'Virement' : 'Paiement'}<br/>
            ID commande : ${order.id}</p>
          </div>
        </div>

        <table>
          <thead>
            <tr><th>Produit</th><th style="text-align:center">Qté</th><th style="text-align:right">Prix unitaire</th><th style="text-align:right">Sous-total</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>

        <div class="totals">
          ${order.subtotal > 0 ? `<p>Sous-total : ${order.subtotal.toFixed(2)} DT</p>` : ''}
          ${order.tax > 0 ? `<p>Taxe : ${order.tax.toFixed(2)} DT</p>` : ''}
          ${order.shipping > 0 ? `<p>Livraison : ${order.shipping.toFixed(2)} DT</p>` : ''}
          <p class="total-final">Total : ${order.total.toFixed(2)} DT</p>
        </div>

        <button onclick="window.print()" style="margin-top:32px;padding:10px 20px;background:#4f46e5;color:#fff;border:none;border-radius:8px;cursor:pointer;">Imprimer / Enregistrer en PDF</button>
      </body>
      </html>
    `);
    invoiceWindow.document.close();
  };

  // Suivre une commande
  const handleTrackOrder = (order) => {
    console.log('🚚 Suivi commande:', order.orderNumber);
    toast.info(`Suivi activé pour la commande ${order.orderNumber}`, {
      position: "top-right",
      autoClose: 3000
    });
  };

  // Charger les commandes au montage du composant
  useEffect(() => {
    fetchOrders();
    
    // Rafraîchir les commandes toutes les 30 secondes
    const interval = setInterval(fetchOrders, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Filtrer les commandes par statut
  const filteredOrders = selectedStatus === 'all' 
    ? orders 
    : orders.filter(order => order.status === selectedStatus);

  // Afficher le chargement
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-950">
        <div className="ml-64 lg:ml-72 p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-400">Chargement des commandes...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer position="top-right" theme="dark" />
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-950">
        
        <div className="ml-64 lg:ml-72 p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header avec statistiques */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                    <ShoppingBag className="w-8 h-8 text-blue-400" />
                    Gestion des Commandes
                  </h1>
                  <p className="text-gray-400 text-lg">Données en direct depuis le backend</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={fetchOrders}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Actualiser
                  </button>
                  <button
                    onClick={() => window.open('http://localhost:5001/api/debug/orders', '_blank')}
                    className="px-4 py-2 bg-gray-800/60 text-gray-300 rounded-xl hover:bg-gray-800 transition-all border border-gray-700 flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                    Voir API
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mt-8">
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
                
                <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-purple-500/10 rounded-2xl p-5 shadow-xl hover:border-purple-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl">
                      <DollarSign className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Revenu Total</p>
                      <p className="text-2xl font-bold text-white">{stats.revenue.toFixed(2)} DT</p>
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
                  Filtrez les Commandes
                </h2>
                <div className="text-gray-400 text-sm">
                  {filteredOrders.length} commande{filteredOrders.length !== 1 ? 's' : ''} trouvée{filteredOrders.length !== 1 ? 's' : ''}
                  {stats.cancelled > 0 && ` • Annulées (${stats.cancelled})`}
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
                        <div className="flex items-center gap-2">
                          <Hash className="w-4 h-4 text-blue-400" />
                          <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition">
                            {order.orderNumber}
                          </h3>
                        </div>
                        <span className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 ${getStatusColor(order.status)}`}>
                          {getStatusIcon(order.status)} 
                          <span className="capitalize">
                            {getStatusText(order.status)}
                          </span>
                        </span>
                        {order.isPaid && (
                          <span className="px-2 py-1 rounded-md bg-green-500/20 text-green-400 text-xs font-medium">
                            Payée
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 text-sm">
                        Créée: {formatDate(order.createdAt)}
                        {order.updatedAt !== order.createdAt && ` • Mise à jour: ${formatDate(order.updatedAt)}`}
                      </p>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                        {order.total.toFixed(2)} DT
                      </p>
                      <p className="text-gray-400 text-sm">
                        {order.paymentMethod === 'cash' ? 'Espèces' : 
                         order.paymentMethod === 'card' ? 'Carte' : 
                         order.paymentMethod === 'bank_transfer' ? 'Virement' : 'Paiement'} • 
                        Montant Total
                      </p>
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
                          <p className="text-gray-400 text-sm">Email</p>
                          <p className="text-white flex items-center gap-2">
                            <Mail size={14} className="text-blue-400" /> 
                            {order.email}
                          </p>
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
                              {order.address}
                              {order.city && <><br/>{order.city}, {order.postalCode}</>}
                              {order.country && <><br/>{order.country}</>}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Produits commandés */}
                    <div className="lg:col-span-2">
                      <h4 className="text-white font-medium flex items-center gap-2 text-lg mb-4">
                        <Package className="w-5 h-5 text-blue-400" /> 
                        Produits Commandés ({order.products.length})
                      </h4>
                      <div className="space-y-3">
                        {Array.isArray(order.products) && order.products.map((product, idx) => (
                          <div key={idx} className="flex items-center justify-between p-4 bg-gray-900/50 rounded-xl border border-gray-700 hover:border-blue-500/30 transition">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-gray-800 to-black rounded-lg flex items-center justify-center">
                                {product.image ? (
                                  <img 
                                    src={product.image} 
                                    alt={product.name} 
                                    className="w-full h-full object-cover rounded-lg"
                                  />
                                ) : (
                                  <Package className="w-6 h-6 text-gray-400" />
                                )}
                              </div>
                              <div>
                                <p className="text-white font-medium">{product.name || 'Produit sans nom'}</p>
                                <p className="text-gray-400 text-sm">
                                  Quantité: {product.quantity || 1} × {product.price ? product.price.toFixed(2) : '0.00'} DT
                                  {product._id && <><br/>ID: {product._id.slice(0, 8)}...</>}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-white font-bold">
                                {((product.price || 0) * (product.quantity || 1)).toFixed(2)} DT
                              </p>
                              <p className="text-gray-400 text-sm">Sous-total</p>
                            </div>
                          </div>
                        ))}
                        {order.notes && (
                          <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                            <p className="text-yellow-400 text-sm flex items-center gap-2">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <strong>Note:</strong> {order.notes}
                            </p>
                          </div>
                        )}
                        <div className="flex justify-between items-center pt-4 border-t border-gray-700">
                          <div className="space-y-1">
                            <p className="text-gray-400 text-sm">Total produits: {order.products.length}</p>
                            {order.subtotal > 0 && <p className="text-gray-400 text-sm">Sous-total: {order.subtotal.toFixed(2)} DT</p>}
                            {order.tax > 0 && <p className="text-gray-400 text-sm">Taxe: {order.tax.toFixed(2)} DT</p>}
                            {order.shipping > 0 && <p className="text-gray-400 text-sm">Livraison: {order.shipping.toFixed(2)} DT</p>}
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-white">Total: {order.total.toFixed(2)} DT</p>
                            <p className="text-gray-400 text-sm">TTC</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between pt-6 border-t border-gray-700 gap-4">
                    <div className="text-gray-400 text-sm">
                      <span className="text-white">ID: {order.id.slice(0, 8)}...</span> • 
                      Créée le: {formatDate(order.createdAt).split(',')[0]}
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className="px-4 py-3 rounded-xl bg-gray-900/60 border border-gray-600 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 focus:outline-none transition-all"
                      >
                        <option value="pending" className="bg-gray-800">En Attente</option>
                        <option value="processing" className="bg-gray-800">En Traitement</option>
                        <option value="shipped" className="bg-gray-800">Expédiée</option>
                        <option value="delivered" className="bg-gray-800">Livrée</option>
                        <option value="cancelled" className="bg-gray-800">Annulée</option>
                      </select>
                      
                      <button
                        onClick={() => handleGenerateInvoice(order)}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105"
                      >
                        Générer Facture
                      </button>
                      
                      <button
                        onClick={() => handleTrackOrder(order)}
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
                  {orders.length === 0 
                    ? "Aucune commande n'a été trouvée dans le système. Les nouvelles commandes apparaîtront ici automatiquement."
                    : "Aucune commande ne correspond à vos filtres actuels. Essayez de modifier les filtres ou revenez plus tard."}
                </p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => setSelectedStatus('all')}
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all"
                  >
                    Voir Toutes les Commandes
                  </button>
                  <button
                    onClick={() => window.open('http://localhost:5001/api/debug/create-test-order', '_blank')}
                    className="px-8 py-3 bg-gray-800/60 text-white font-bold rounded-xl hover:bg-gray-800 transition-all border border-gray-700"
                  >
                    Créer Commande Test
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