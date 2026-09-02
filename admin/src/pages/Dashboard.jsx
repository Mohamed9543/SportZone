import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { TrendingUp, Users, Package, ShoppingBag, DollarSign, Star } from 'lucide-react';
import { toast } from 'react-toastify';

const PERIODS = [
  { value: 'day', label: 'Jour' },
  { value: 'week', label: 'Semaine' },
  { value: 'month', label: 'Mois' },
  { value: 'year', label: 'Année' },
];

const STATUS_LABELS = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  processing: 'En préparation',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-purple-500/50 transition-colors">
    <div className="flex items-center justify-between mb-3">
      <div className={`p-3 rounded-xl bg-gradient-to-br ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
    </div>
    <p className="text-white/60 text-sm mb-1">{label}</p>
    <p className="text-2xl font-bold text-white">{value}</p>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');

  useEffect(() => {
    load();
  }, [period]);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/stats', { params: { period } });
      setStats(data.stats);
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Impossible de charger les statistiques');
    } finally {
      setLoading(false);
    }
  };

  const maxDayRevenue = stats?.salesByDay?.length ? Math.max(...stats.salesByDay.map((d) => d.revenue), 1) : 1;
  const maxStatusCount = stats?.ordersByStatus ? Math.max(...Object.values(stats.ordersByStatus), 1) : 1;

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 50%, #16213e 100%)' }}>
      <div className="ml-64 lg:ml-72 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-black text-white mb-1">Dashboard</h1>
              <p className="text-white/60">Vue d'ensemble de l'activité</p>
            </div>
            <div className="flex gap-2 bg-white/5 border border-white/10 rounded-xl p-1">
              {PERIODS.map((p) => (
                <button
                  key={p.value}
                  onClick={() => setPeriod(p.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${period === p.value ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white' : 'text-white/60 hover:text-white'}`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {loading || !stats ? (
            <div className="flex items-center justify-center py-32">
              <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard icon={DollarSign} label="Chiffre d'affaires total" value={`${stats.totalRevenue.toLocaleString()} DT`} color="from-green-500 to-emerald-600" />
                <StatCard icon={ShoppingBag} label="Commandes totales" value={stats.totalOrders} color="from-blue-500 to-cyan-600" />
                <StatCard icon={Package} label="Produits actifs" value={stats.totalProducts} color="from-purple-500 to-pink-600" />
                <StatCard icon={Users} label="Utilisateurs" value={stats.totalUsers} color="from-orange-500 to-red-600" />
              </div>

              <div className="grid lg:grid-cols-2 gap-6 mb-8">
                <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><TrendingUp size={18} /> Ventes ({PERIODS.find((p) => p.value === period)?.label.toLowerCase()})</h3>
                  {stats.salesByDay.length === 0 ? (
                    <p className="text-white/40 text-sm py-12 text-center">Aucune vente sur cette période</p>
                  ) : (
                    <div className="flex items-end gap-2 h-48">
                      {stats.salesByDay.map((d) => (
                        <div key={d.date} className="flex-1 flex flex-col items-center justify-end gap-2 group">
                          <span className="text-xs text-white/50 opacity-0 group-hover:opacity-100 transition">{d.revenue.toFixed(0)} DT</span>
                          <div
                            className="w-full bg-gradient-to-t from-purple-600 to-blue-500 rounded-t-lg transition-all"
                            style={{ height: `${Math.max(4, (d.revenue / maxDayRevenue) * 100)}%` }}
                          />
                          <span className="text-[10px] text-white/40">{d.date.slice(5)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 pt-4 border-t border-white/10 flex justify-between text-sm">
                    <span className="text-white/60">{stats.periodOrders} commande{stats.periodOrders > 1 ? 's' : ''}</span>
                    <span className="text-white font-bold">{stats.periodRevenue.toLocaleString()} DT</span>
                  </div>
                </div>

                <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-white mb-6">Commandes par statut</h3>
                  <div className="space-y-3">
                    {Object.entries(stats.ordersByStatus).map(([status, count]) => (
                      <div key={status} className="flex items-center gap-3">
                        <span className="w-28 text-sm text-white/60">{STATUS_LABELS[status] || status}</span>
                        <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full" style={{ width: `${(count / maxStatusCount) * 100}%` }} />
                        </div>
                        <span className="w-8 text-right text-white font-medium text-sm">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Star size={18} /> Produits populaires</h3>
                  {stats.topProducts.length === 0 ? (
                    <p className="text-white/40 text-sm">Aucun produit</p>
                  ) : (
                    <div className="space-y-3">
                      {stats.topProducts.map((p) => (
                        <div key={p._id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                          <div>
                            <p className="text-white font-medium">{p.name}</p>
                            <p className="text-white/50 text-xs">{p.reviewsCount} avis · {p.rating.toFixed(1)} ★</p>
                          </div>
                          <span className="text-white font-bold">{p.price.toLocaleString()} DT</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-white mb-6">À traiter</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                      <span className="text-yellow-300 text-sm">Commandes en attente</span>
                      <span className="text-yellow-300 font-bold">{stats.ordersByStatus.pending}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                      <span className="text-blue-300 text-sm">Avis à modérer</span>
                      <span className="text-blue-300 font-bold">{stats.pendingReviews}</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
