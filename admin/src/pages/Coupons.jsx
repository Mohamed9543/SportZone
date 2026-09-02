import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Tag, Plus, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';

const emptyForm = { code: '', type: 'percent', value: '', minOrderAmount: '', maxUses: '', expiresAt: '' };

export default function Coupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/coupons');
      setCoupons(data.coupons || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de charger les codes promo');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        code: form.code.trim().toUpperCase(),
        type: form.type,
        value: parseFloat(form.value),
        minOrderAmount: form.minOrderAmount ? parseFloat(form.minOrderAmount) : 0,
        maxUses: form.maxUses ? parseInt(form.maxUses, 10) : undefined,
        expiresAt: form.expiresAt || undefined,
      };
      await api.post('/coupons', payload);
      toast.success(`Code promo "${payload.code}" créé`);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de créer ce code promo');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, code) => {
    if (!window.confirm(`Supprimer le code promo "${code}" ?`)) return;
    try {
      await api.delete(`/coupons/${id}`);
      setCoupons((prev) => prev.filter((c) => c._id !== id));
      toast.success('Code promo supprimé');
    } catch (error) {
      toast.error('Impossible de supprimer ce code promo');
    }
  };

  const isExpired = (c) => c.expiresAt && new Date(c.expiresAt) < new Date();
  const isExhausted = (c) => c.maxUses && c.usedCount >= c.maxUses;

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 50%, #16213e 100%)' }}>
      <div className="ml-64 lg:ml-72 p-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-black text-white mb-1">Codes promo</h1>
              <p className="text-white/60">{coupons.length} code{coupons.length > 1 ? 's' : ''}</p>
            </div>
            <button
              onClick={() => setShowForm((s) => !s)}
              className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl text-white font-medium hover:scale-105 transition"
            >
              <Plus size={18} /> Nouveau code
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6 mb-8 grid sm:grid-cols-3 gap-4">
              <input required placeholder="CODE (ex: SUMMER20)" value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40" />
              <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white">
                <option value="percent" className="bg-gray-800">Pourcentage (%)</option>
                <option value="fixed" className="bg-gray-800">Montant fixe (DT)</option>
              </select>
              <input required type="number" step="0.01" placeholder={form.type === 'percent' ? 'Valeur (ex: 20)' : 'Montant (DT)'} value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40" />
              <input type="number" step="0.01" placeholder="Montant minimum de commande (DT)" value={form.minOrderAmount} onChange={(e) => setForm((f) => ({ ...f, minOrderAmount: e.target.value }))} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40" />
              <input type="number" placeholder="Nombre d'utilisations max" value={form.maxUses} onChange={(e) => setForm((f) => ({ ...f, maxUses: e.target.value }))} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40" />
              <input type="date" value={form.expiresAt} onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" />
              <div className="sm:col-span-3 flex gap-3">
                <button type="submit" disabled={submitting} className="px-6 py-3 bg-green-600 rounded-xl font-medium hover:bg-green-700 transition disabled:opacity-50">
                  {submitting ? 'Création...' : 'Créer le code'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 bg-white/10 rounded-xl font-medium hover:bg-white/20 transition">Annuler</button>
              </div>
            </form>
          )}

          <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
            {loading ? (
              <div className="flex justify-center py-20"><div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>
            ) : coupons.length === 0 ? (
              <div className="p-12 text-center text-white/40">
                <Tag size={40} className="mx-auto mb-4 opacity-50" />
                Aucun code promo créé
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left p-5 text-white font-bold">Code</th>
                    <th className="text-left p-5 text-white font-bold">Réduction</th>
                    <th className="text-left p-5 text-white font-bold">Min. commande</th>
                    <th className="text-left p-5 text-white font-bold">Utilisations</th>
                    <th className="text-left p-5 text-white font-bold">Expire le</th>
                    <th className="text-left p-5 text-white font-bold">Statut</th>
                    <th className="text-left p-5 text-white font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((c) => (
                    <tr key={c._id} className="border-b border-white/5 hover:bg-white/5 transition">
                      <td className="p-5"><span className="font-mono text-purple-300 font-bold">{c.code}</span></td>
                      <td className="p-5 text-white">{c.type === 'percent' ? `${c.value}%` : `${c.value} DT`}</td>
                      <td className="p-5 text-white/70">{c.minOrderAmount || 0} DT</td>
                      <td className="p-5 text-white/70">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ''}</td>
                      <td className="p-5 text-white/70">{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString('fr-FR') : '—'}</td>
                      <td className="p-5">
                        {!c.isActive || isExpired(c) || isExhausted(c) ? (
                          <span className="px-3 py-1 rounded-full text-xs bg-red-500/20 text-red-300 border border-red-500/30">Inactif</span>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-xs bg-green-500/20 text-green-300 border border-green-500/30">Actif</span>
                        )}
                      </td>
                      <td className="p-5">
                        <button onClick={() => handleDelete(c._id, c.code)} className="p-2 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 transition">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
