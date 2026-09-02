import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { Search, ShieldOff, ShieldCheck, X, ShoppingBag, Mail, Phone } from 'lucide-react';
import { toast } from 'react-toastify';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [activity, setActivity] = useState(null);
  const [activityLoading, setActivityLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', { params: { q: search || undefined } });
      setUsers(data.users || []);
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Impossible de charger les utilisateurs');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const openActivity = async (user) => {
    setSelected(user);
    setActivityLoading(true);
    try {
      const { data } = await api.get(`/admin/users/${user._id}`);
      setActivity(data);
    } catch (error) {
      toast.error("Impossible de charger l'activité de cet utilisateur");
    } finally {
      setActivityLoading(false);
    }
  };

  const toggleBlocked = async (user) => {
    const action = user.isBlocked ? 'débloquer' : 'bloquer';
    if (!window.confirm(`Confirmer : ${action} le compte de ${user.firstName} ${user.lastName} ?`)) return;
    try {
      const { data } = await api.put(`/admin/users/${user._id}/block`, { blocked: !user.isBlocked });
      setUsers((prev) => prev.map((u) => (u._id === user._id ? data.user : u)));
      if (selected?._id === user._id) setSelected(data.user);
      toast.success(`Compte ${data.user.isBlocked ? 'bloqué' : 'débloqué'}`);
    } catch (error) {
      toast.error('Impossible de mettre à jour ce compte');
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 50%, #16213e 100%)' }}>
      <div className="ml-64 lg:ml-72 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-black text-white mb-2">Utilisateurs</h1>
            <p className="text-white/60">{users.length} compte{users.length > 1 ? 's' : ''}</p>
          </div>

          <div className="relative mb-6 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom ou email..."
              className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 outline-none focus:border-purple-500 transition"
            />
          </div>

          <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center py-24">
                <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left p-5 text-white font-bold">Utilisateur</th>
                    <th className="text-left p-5 text-white font-bold">Rôle</th>
                    <th className="text-left p-5 text-white font-bold">Statut</th>
                    <th className="text-left p-5 text-white font-bold">Inscrit le</th>
                    <th className="text-left p-5 text-white font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-12 text-center text-white/40">Aucun utilisateur trouvé</td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u._id} className="border-b border-white/5 hover:bg-white/5 transition">
                        <td className="p-5">
                          <button onClick={() => openActivity(u)} className="text-left hover:text-purple-300 transition">
                            <p className="text-white font-medium">{u.firstName} {u.lastName}</p>
                            <p className="text-white/50 text-sm">{u.email}</p>
                          </button>
                        </td>
                        <td className="p-5">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-gray-500/20 text-gray-300 border border-gray-500/30'}`}>
                            {u.role === 'admin' ? 'Administrateur' : 'Client'}
                          </span>
                        </td>
                        <td className="p-5">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${u.isBlocked ? 'bg-red-500/20 text-red-300 border border-red-500/30' : 'bg-green-500/20 text-green-300 border border-green-500/30'}`}>
                            {u.isBlocked ? 'Bloqué' : 'Actif'}
                          </span>
                        </td>
                        <td className="p-5 text-white/60 text-sm">{new Date(u.createdAt).toLocaleDateString('fr-FR')}</td>
                        <td className="p-5">
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => toggleBlocked(u)}
                              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition border ${u.isBlocked ? 'bg-green-500/20 text-green-300 border-green-500/30 hover:bg-green-500/30' : 'bg-red-500/20 text-red-300 border-red-500/30 hover:bg-red-500/30'}`}
                            >
                              {u.isBlocked ? <ShieldCheck size={14} /> : <ShieldOff size={14} />}
                              {u.isBlocked ? 'Débloquer' : 'Bloquer'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => { setSelected(null); setActivity(null); }} />
          <div className="relative bg-gray-900 border border-white/10 rounded-2xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">{selected.firstName} {selected.lastName}</h3>
              <button onClick={() => { setSelected(null); setActivity(null); }} className="text-white/50 hover:text-white"><X size={20} /></button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 mb-6">
              <div className="flex items-center gap-2 text-white/70 text-sm"><Mail size={14} /> {selected.email}</div>
              <div className="flex items-center gap-2 text-white/70 text-sm"><Phone size={14} /> {selected.phone || 'Non renseigné'}</div>
            </div>

            <h4 className="text-white font-semibold mb-3 flex items-center gap-2"><ShoppingBag size={16} /> Commandes</h4>
            {activityLoading ? (
              <div className="py-8 flex justify-center"><div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>
            ) : activity?.orders?.length > 0 ? (
              <div className="space-y-2">
                {activity.orders.map((o) => (
                  <div key={o._id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl text-sm">
                    <span className="text-white/80 font-mono">{o.orderNumber}</span>
                    <span className="text-white/50 capitalize">{o.status.replace(/_/g, ' ')}</span>
                    <span className="text-white font-bold">{o.total?.toLocaleString()} DT</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-white/40 text-sm">Aucune commande</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
