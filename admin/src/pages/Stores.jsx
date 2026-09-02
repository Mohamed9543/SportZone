import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Store as StoreIcon, Plus, Trash2, MapPin, Phone, Clock } from 'lucide-react';
import { toast } from 'react-toastify';

const emptyForm = { name: '', street: '', city: '', zipCode: '', phone: '', openingHours: 'Lun-Sam 9h-19h' };

export default function Stores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/stores/all');
      setStores(data.stores || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de charger les magasins');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/stores', {
        name: form.name,
        address: { street: form.street, city: form.city, zipCode: form.zipCode },
        phone: form.phone,
        openingHours: form.openingHours,
      });
      toast.success('Magasin créé');
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de créer ce magasin');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Désactiver le magasin "${name}" ?`)) return;
    try {
      await api.delete(`/stores/${id}`);
      load();
      toast.success('Magasin désactivé');
    } catch (error) {
      toast.error('Impossible de désactiver ce magasin');
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 50%, #16213e 100%)' }}>
      <div className="ml-64 lg:ml-72 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-black text-white mb-1 flex items-center gap-2"><StoreIcon size={24} /> Magasins</h1>
              <p className="text-white/60">Points de retrait Click &amp; Collect</p>
            </div>
            <button onClick={() => setShowForm((s) => !s)} className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl text-white font-medium hover:scale-105 transition">
              <Plus size={18} /> Nouveau magasin
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6 mb-8 grid sm:grid-cols-2 gap-4">
              <input required placeholder="Nom du magasin" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40" />
              <input required placeholder="Téléphone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40" />
              <input required placeholder="Adresse" value={form.street} onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))} className="sm:col-span-2 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40" />
              <input required placeholder="Ville" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40" />
              <input placeholder="Code postal" value={form.zipCode} onChange={(e) => setForm((f) => ({ ...f, zipCode: e.target.value }))} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40" />
              <input placeholder="Horaires (ex: Lun-Sam 9h-19h)" value={form.openingHours} onChange={(e) => setForm((f) => ({ ...f, openingHours: e.target.value }))} className="sm:col-span-2 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40" />
              <div className="sm:col-span-2 flex gap-3">
                <button type="submit" disabled={submitting} className="px-6 py-3 bg-green-600 rounded-xl font-medium hover:bg-green-700 transition disabled:opacity-50">
                  {submitting ? 'Création...' : 'Créer le magasin'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 bg-white/10 rounded-xl font-medium hover:bg-white/20 transition">Annuler</button>
              </div>
            </form>
          )}

          {loading ? (
            <div className="flex justify-center py-20"><div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>
          ) : stores.length === 0 ? (
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-12 text-center text-white/40">
              Aucun magasin. Ajoutez-en un pour activer le retrait en magasin au checkout.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {stores.map((s) => (
                <div key={s._id} className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-bold text-white">{s.name}</h3>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${s.isActive ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                        {s.isActive ? 'Actif' : 'Inactif'}
                      </span>
                      {s.isActive && (
                        <button onClick={() => handleDelete(s._id, s.name)} className="text-red-400 hover:text-red-300"><Trash2 size={16} /></button>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2 text-sm text-white/60">
                    <p className="flex items-center gap-2"><MapPin size={14} /> {s.address?.street}, {s.address?.city} {s.address?.zipCode}</p>
                    <p className="flex items-center gap-2"><Phone size={14} /> {s.phone}</p>
                    <p className="flex items-center gap-2"><Clock size={14} /> {s.openingHours}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
