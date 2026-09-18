import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { XCircle, RotateCcw } from 'lucide-react';
import { toast } from 'react-toastify';
import DeliveryTracker from '../components/DeliveryTracker';
import { fetchOrderById, cancelOrder, requestReturn } from '../services/orders';

const STATUS_ORDER = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
const CANCELLABLE = ['pending', 'confirmed', 'processing'];

const TrackingPage = () => {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [returnReason, setReturnReason] = useState('');
  const [returnItems, setReturnItems] = useState({});
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const id = orderId || order?._id;

  useEffect(() => {
    if (!id) return;
    load();
  }, [id]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchOrderById(id);
      setOrder(data);
    } catch (err) {
      console.error('❌ Erreur chargement commande:', err);
      setError('Impossible de charger cette commande.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Confirmer l\'annulation de cette commande ?')) return;
    setCancelling(true);
    try {
      const updated = await cancelOrder(id, 'Annulée par le client');
      setOrder(updated);
      toast.success('Commande annulée');
    } catch (err) {
      toast.error(err.response?.data?.error || "Impossible d'annuler cette commande");
    } finally {
      setCancelling(false);
    }
  };

  const toggleReturnItem = (index, checked) => {
    setReturnItems((prev) => ({ ...prev, [index]: checked }));
  };

  const handleRequestReturn = async (e) => {
    e.preventDefault();
    const selectedItems = order.items.filter((_, index) => returnItems[index]);
    if (selectedItems.length === 0) {
      toast.error('Sélectionnez au moins un article à retourner');
      return;
    }
    setSubmittingReturn(true);
    try {
      const updated = await requestReturn(id, {
        reason: returnReason,
        items: selectedItems.map((i) => ({ product: i.product, quantity: i.quantity })),
      });
      setOrder(updated);
      setShowReturnForm(false);
      toast.success('Demande de retour envoyée');
    } catch (err) {
      toast.error(err.response?.data?.error || "Impossible d'envoyer la demande de retour");
    } finally {
      setSubmittingReturn(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-black py-20">
        <div className="max-w-2xl mx-auto px-6">
          <div className="bg-gray-800 rounded-2xl border border-gray-700 p-8 text-center">
            <div className="text-6xl mb-6">📦</div>
            <h2 className="text-2xl font-bold text-white mb-4">Aucune commande trouvée</h2>
            <p className="text-gray-400 mb-8">{error || "Nous n'avons pas trouvé de commande à suivre."}</p>
            <button onClick={() => navigate('/shop')} className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:scale-105 transition">
              Voir la boutique
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isCancelled = order.status === 'cancelled';
  const currentIndex = STATUS_ORDER.indexOf(order.status);
  const progress = isCancelled ? 0 : Math.round(((currentIndex + 1) / STATUS_ORDER.length) * 100);
  const address = order.shippingAddress || {};
  const items = order.items || [];

  return (
    <div className="min-h-screen bg-black py-12">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white">Suivi de commande</h1>
            <p className="text-gray-400 mt-2">
              Numéro: <span className="font-mono text-blue-400">{order.orderNumber}</span>
            </p>
          </div>
          <div className="bg-gray-800 rounded-xl px-6 py-3 border border-gray-700">
            <p className="text-gray-400 text-sm">Date de commande</p>
            <p className="text-white font-semibold">{new Date(order.createdAt).toLocaleDateString('fr-FR')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 p-8">
              {isCancelled ? (
                <div className="text-center py-8">
                  <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-white mb-2">Commande annulée</h2>
                  {order.cancelReason && <p className="text-gray-400">{order.cancelReason}</p>}
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-white">Statut de livraison</h2>
                      <p className="text-gray-400">Suivez l'avancement de votre commande</p>
                    </div>
                    {order.trackingNumber && (
                      <div className="text-right">
                        <p className="text-gray-400 text-sm">N° de suivi</p>
                        <p className="text-green-400 font-mono font-bold">{order.trackingNumber}</p>
                      </div>
                    )}
                  </div>
                  <DeliveryTracker progress={progress} currentStatus={order.status} />
                </>
              )}

              {order.statusHistory?.length > 0 && (
                <div className="mt-8 pt-8 border-t border-gray-700">
                  <h3 className="text-lg font-bold text-white mb-4">Historique</h3>
                  <ul className="space-y-2 text-sm">
                    {[...order.statusHistory].reverse().map((h, i) => (
                      <li key={i} className="flex justify-between text-gray-400">
                        <span className="capitalize">{h.status.replace(/_/g, ' ')}</span>
                        <span>{new Date(h.date).toLocaleString('fr-FR')}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-8 pt-8 border-t border-gray-700 flex flex-wrap gap-3">
                {CANCELLABLE.includes(order.status) && (
                  <button onClick={handleCancel} disabled={cancelling} className="flex items-center gap-2 px-5 py-3 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-xl transition text-sm disabled:opacity-50">
                    <XCircle size={16} /> {cancelling ? 'Annulation...' : 'Annuler la commande'}
                  </button>
                )}
                {order.status === 'delivered' && order.return?.status === 'none' && (
                  <button onClick={() => setShowReturnForm((s) => !s)} className="flex items-center gap-2 px-5 py-3 bg-orange-500/20 text-orange-400 hover:bg-orange-500/30 rounded-xl transition text-sm">
                    <RotateCcw size={16} /> Demander un retour
                  </button>
                )}
                {order.return?.status && order.return.status !== 'none' && (
                  <span className="px-5 py-3 bg-blue-500/20 text-blue-400 rounded-xl text-sm capitalize">Retour : {order.return.status.replace(/_/g, ' ')}</span>
                )}
              </div>

              {showReturnForm && (
                <form onSubmit={handleRequestReturn} className="mt-6 bg-gray-900/50 rounded-xl p-6 border border-gray-700">
                  <label className="block text-sm text-gray-400 mb-2">Articles à retourner</label>
                  <div className="space-y-2 mb-4">
                    {items.map((item, index) => (
                      <label key={index} className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!returnItems[index]}
                          onChange={(e) => toggleReturnItem(index, e.target.checked)}
                          className="w-4 h-4 accent-orange-500"
                        />
                        <span className="text-sm text-white">{item.name} × {item.quantity}</span>
                      </label>
                    ))}
                  </div>
                  <label className="block text-sm text-gray-400 mb-2">Motif du retour</label>
                  <textarea
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    required
                    rows={3}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-white outline-none focus:border-blue-500 mb-4"
                    placeholder="Expliquez la raison de votre demande de retour..."
                  />
                  <button type="submit" disabled={submittingReturn} className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl font-medium text-sm disabled:opacity-50">
                    {submittingReturn ? 'Envoi...' : 'Envoyer la demande'}
                  </button>
                </form>
              )}
            </div>

            {items.length > 0 && (
              <div className="bg-gray-800 rounded-2xl border border-gray-700 p-8 mt-8">
                <h3 className="text-xl font-bold text-white mb-6">Articles commandés</h3>
                <div className="space-y-4">
                  {items.map((item, index) => (
                    <div key={index} className="flex items-center justify-between py-4 border-b border-gray-700 last:border-0">
                      <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 bg-gray-700 rounded-xl flex items-center justify-center text-lg font-bold">{item.name?.[0] || 'P'}</div>
                        <div>
                          <h4 className="font-semibold text-white">{item.name}</h4>
                          <p className="text-gray-400 text-sm">Qté: {item.quantity}{item.size ? ` · Taille ${item.size}` : ''}</p>
                        </div>
                      </div>
                      <p className="text-lg font-bold text-white">{(item.price * item.quantity).toLocaleString()} DT</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-8">
            <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6">
              <h3 className="font-semibold text-white mb-4 text-lg">Informations de livraison</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-gray-400 text-sm">Destinataire</p>
                  <p className="font-medium text-white">{address.fullName}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Contact</p>
                  <p className="font-medium text-white">{address.phone}</p>
                  <p className="font-medium text-white">{address.email}</p>
                </div>
                {order.shippingMethod === 'pickup' && order.pickupStore ? (
                  <div>
                    <p className="text-gray-400 text-sm">Retrait en magasin</p>
                    <p className="font-medium text-white">{order.pickupStore.name}</p>
                    <p className="text-gray-400 text-sm">{order.pickupStore.address?.street}, {order.pickupStore.address?.city}</p>
                    <p className="text-gray-500 text-xs">{order.pickupStore.openingHours}</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-gray-400 text-sm">Adresse</p>
                    <p className="font-medium text-white">{address.street}</p>
                    <p className="font-medium text-white">{address.city} {address.zipCode}</p>
                  </div>
                )}
                <div>
                  <p className="text-gray-400 text-sm">Méthode de paiement</p>
                  <p className="font-medium text-white">{order.paymentMethod === 'card' ? '💳 Carte Bancaire' : '💰 Paiement à la Livraison'}</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6">
              <h3 className="font-semibold text-white mb-4 text-lg">Total de la commande</h3>
              <div className="space-y-3">
                <div className="flex justify-between"><span className="text-gray-400">Sous-total</span><span className="text-white">{order.subtotal?.toLocaleString()} DT</span></div>
                {order.discountAmount > 0 && <div className="flex justify-between text-green-400"><span>Réduction</span><span>-{order.discountAmount.toLocaleString()} DT</span></div>}
                <div className="flex justify-between"><span className="text-gray-400">Livraison</span><span className="text-white">{order.shippingCost === 0 ? 'Gratuite' : `${order.shippingCost} DT`}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">TVA</span><span className="text-white">{order.tax?.toLocaleString()} DT</span></div>
                <div className="pt-4 border-t border-gray-700">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-bold text-white">Total</span>
                    <span className="text-2xl font-bold text-blue-400">{order.total?.toLocaleString()} DT</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button onClick={() => navigate('/shop')} className="w-full py-4 bg-gradient-to-r from-orange-500 to-pink-600 text-white rounded-xl font-semibold hover:scale-105 transition">
                Continuer mes achats
              </button>
              <button onClick={() => window.print()} className="w-full py-4 border border-gray-600 text-gray-300 rounded-xl font-semibold hover:bg-gray-700 transition">
                Imprimer le reçu
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackingPage;
