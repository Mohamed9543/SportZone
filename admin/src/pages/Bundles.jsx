import React, { useState, useEffect } from 'react';
import api, { resolveImageUrl } from '../services/api';
import { Package, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'react-toastify';

export default function Bundles() {
  const [bundles, setBundles] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '', items: [] });

  const load = async () => {
    setLoading(true);
    try {
      const [bundlesRes, productsRes] = await Promise.all([
        api.get('/bundles/all'),
        api.get('/all-products'),
      ]);
      setBundles(bundlesRes.data.bundles || []);
      setProducts(productsRes.data.products || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de charger les packs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const addItem = (productId) => {
    if (!productId || form.items.some((i) => i.product === productId)) return;
    setForm((f) => ({ ...f, items: [...f.items, { product: productId, quantity: 1 }] }));
  };

  const removeItem = (productId) => {
    setForm((f) => ({ ...f, items: f.items.filter((i) => i.product !== productId) }));
  };

  const updateQuantity = (productId, quantity) => {
    setForm((f) => ({ ...f, items: f.items.map((i) => (i.product === productId ? { ...i, quantity: Math.max(1, quantity) } : i)) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.items.length < 2) {
      toast.error('Un pack doit contenir au moins 2 produits');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/bundles', {
        name: form.name,
        description: form.description,
        price: parseFloat(form.price),
        products: form.items.map((i) => ({ product: i.product, quantity: i.quantity })),
      });
      toast.success('Pack créé');
      setForm({ name: '', description: '', price: '', items: [] });
      setShowForm(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de créer ce pack');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Désactiver le pack "${name}" ?`)) return;
    try {
      await api.delete(`/bundles/${id}`);
      load();
      toast.success('Pack désactivé');
    } catch (error) {
      toast.error('Impossible de désactiver ce pack');
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 50%, #16213e 100%)' }}>
      <div className="ml-64 lg:ml-72 p-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-black text-white mb-1 flex items-center gap-2"><Package size={24} /> Packs sportifs</h1>
              <p className="text-white/60">{bundles.length} pack{bundles.length > 1 ? 's' : ''}</p>
            </div>
            <button onClick={() => setShowForm((s) => !s)} className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl text-white font-medium hover:scale-105 transition">
              <Plus size={18} /> Nouveau pack
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6 mb-8 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <input required placeholder="Nom du pack" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40" />
                <input required type="number" step="0.01" placeholder="Prix du pack (DT)" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40" />
              </div>
              <textarea placeholder="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={2} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40" />

              <div>
                <label className="block text-sm text-white/60 mb-2">Ajouter des produits au pack</label>
                <select onChange={(e) => { addItem(e.target.value); e.target.value = ''; }} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" defaultValue="">
                  <option value="" disabled className="bg-gray-800">Choisir un produit...</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id} className="bg-gray-800">{p.name} — {p.price} DT</option>
                  ))}
                </select>
              </div>

              {form.items.length > 0 && (
                <div className="space-y-2">
                  {form.items.map((item) => {
                    const product = products.find((p) => p._id === item.product);
                    if (!product) return null;
                    return (
                      <div key={item.product} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                        <img src={resolveImageUrl(product.images?.[0]?.url)} alt={product.name} className="w-10 h-10 rounded-lg object-cover" />
                        <span className="flex-1 text-white text-sm">{product.name} ({product.price} DT)</span>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.product, parseInt(e.target.value, 10) || 1)}
                          className="w-16 px-2 py-1 bg-gray-800 border border-white/10 rounded-lg text-white text-sm"
                        />
                        <button type="button" onClick={() => removeItem(item.product)} className="text-red-400 hover:text-red-300"><X size={16} /></button>
                      </div>
                    );
                  })}
                  <p className="text-xs text-white/40">
                    Total individuel : {form.items.reduce((sum, i) => sum + (products.find((p) => p._id === i.product)?.price || 0) * i.quantity, 0).toLocaleString()} DT
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button type="submit" disabled={submitting} className="px-6 py-3 bg-green-600 rounded-xl font-medium hover:bg-green-700 transition disabled:opacity-50">
                  {submitting ? 'Création...' : 'Créer le pack'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 bg-white/10 rounded-xl font-medium hover:bg-white/20 transition">Annuler</button>
              </div>
            </form>
          )}

          {loading ? (
            <div className="flex justify-center py-20"><div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>
          ) : bundles.length === 0 ? (
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-12 text-center text-white/40">
              Aucun pack créé pour le moment.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {bundles.map((b) => (
                <div key={b._id} className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-bold text-white">{b.name}</h3>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${b.isActive ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                        {b.isActive ? 'Actif' : 'Inactif'}
                      </span>
                      {b.isActive && (
                        <button onClick={() => handleDelete(b._id, b.name)} className="text-red-400 hover:text-red-300"><Trash2 size={16} /></button>
                      )}
                    </div>
                  </div>
                  <p className="text-white/60 text-sm mb-3">{b.description}</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold text-white">{b.price} DT</span>
                    {b.originalTotal > b.price && <span className="text-sm text-white/40 line-through">{b.originalTotal} DT</span>}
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
