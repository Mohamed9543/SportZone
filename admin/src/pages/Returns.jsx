import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { RotateCcw, Package } from 'lucide-react';
import { toast } from 'react-toastify';

const STATUS_LABELS = {
  requested: 'Demande envoyée',
  accepted: 'Acceptée',
  in_transit: 'En retour',
  received: 'Reçue',
  refunded: 'Remboursée',
  rejected: 'Refusée',
};

const STATUS_COLORS = {
  requested: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  accepted: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  in_transit: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  received: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  refunded: 'bg-green-500/20 text-green-300 border-green-500/30',
  rejected: 'bg-red-500/20 text-red-300 border-red-500/30',
};

const NEXT_STATUSES = {
  requested: ['accepted', 'rejected'],
  accepted: ['in_transit', 'rejected'],
  in_transit: ['received'],
  received: ['refunded'],
  refunded: [],
  rejected: [],
};

export default function Returns() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders/returns', { params: { status: filter } });
      setOrders(data.orders || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de charger les retours');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filter]);

  const updateStatus = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await api.put(`/orders/${orderId}/return`, { status });
      toast.success(`Retour mis à jour : ${STATUS_LABELS[status]}`);
      load();
    } catch (error) {
      toast.error("Impossible de mettre à jour ce retour");
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 50%, #16213e 100%)' }}>
      <div className="ml-64 lg:ml-72 p-6">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-black text-white mb-1 flex items-center gap-2"><RotateCcw size={24} /> Retours &amp; remboursements</h1>
            <p className="text-white/60">{orders.length} demande{orders.length > 1 ? 's' : ''}</p>
          </div>

          <div className="flex gap-2 mb-6 flex-wrap">
            {['all', ...Object.keys(STATUS_LABELS)].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-4 py-2 rounded-full text-sm transition ${filter === s ? 'bg-purple-600 text-white' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}
              >
                {s === 'all' ? 'Toutes' : STATUS_LABELS[s]}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>
          ) : orders.length === 0 ? (
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-12 text-center text-white/40">
              <Package size={40} className="mx-auto mb-4 opacity-50" />
              Aucune demande de retour
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order._id} className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                  <div className="flex items-start justify-between mb-3 flex-wrap gap-2">
                    <div>
                      <p className="font-mono text-purple-300 font-bold">{order.orderNumber}</p>
                      <p className="text-white/60 text-sm">{order.shippingAddress?.fullName} · {order.shippingAddress?.email}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs border ${STATUS_COLORS[order.return.status]}`}>
                      {STATUS_LABELS[order.return.status]}
                    </span>
                  </div>
                  <p className="text-white/80 text-sm mb-3"><span className="text-white/50">Motif :</span> {order.return.reason || '—'}</p>
                  <p className="text-white/50 text-xs mb-4">Demandé le {new Date(order.return.requestedAt).toLocaleString('fr-FR')}</p>

                  {NEXT_STATUSES[order.return.status]?.length > 0 && (
                    <div className="flex gap-2">
                      {NEXT_STATUSES[order.return.status].map((nextStatus) => (
                        <button
                          key={nextStatus}
                          onClick={() => updateStatus(order._id, nextStatus)}
                          disabled={updating === order._id}
                          className={`px-4 py-2 rounded-lg text-sm transition border disabled:opacity-50 ${STATUS_COLORS[nextStatus]}`}
                        >
                          → {STATUS_LABELS[nextStatus]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
