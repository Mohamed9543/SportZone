import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Star, Check, X, Flag, BadgeCheck } from 'lucide-react';
import { toast } from 'react-toastify';

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reviews', { params: { status: 'pending' } });
      setReviews(data.reviews || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de charger les avis');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const moderate = async (id, status) => {
    try {
      await api.put(`/admin/reviews/${id}`, { status });
      setReviews((prev) => prev.filter((r) => r._id !== id));
      toast.success(status === 'approved' ? 'Avis approuvé' : 'Avis rejeté');
    } catch (error) {
      toast.error('Impossible de mettre à jour cet avis');
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 50%, #16213e 100%)' }}>
      <div className="ml-64 lg:ml-72 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-black text-white mb-1 flex items-center gap-2"><Flag size={24} /> Avis à modérer</h1>
            <p className="text-white/60">{reviews.length} avis en attente</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>
          ) : reviews.length === 0 ? (
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-12 text-center text-white/40">
              Aucun avis en attente de modération 🎉
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r._id} className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                    <div className="flex items-center gap-3">
                      <span className="text-white font-medium">{r.user?.firstName} {r.user?.lastName}</span>
                      {r.isVerifiedPurchase && (
                        <span className="flex items-center gap-1 text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded-full">
                          <BadgeCheck className="w-3 h-3" /> Achat vérifié
                        </span>
                      )}
                      <span className="text-white/40 text-sm">sur {r.product?.name}</span>
                    </div>
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} className={i < r.rating ? 'fill-yellow-500 text-yellow-500' : 'text-gray-700'} />
                      ))}
                    </div>
                  </div>
                  <p className="text-white/80 mb-4">{r.comment}</p>
                  <div className="flex gap-3">
                    <button onClick={() => moderate(r._id, 'approved')} className="flex items-center gap-2 px-4 py-2 bg-green-500/20 text-green-300 hover:bg-green-500/30 rounded-lg text-sm transition border border-green-500/30">
                      <Check size={16} /> Approuver
                    </button>
                    <button onClick={() => moderate(r._id, 'rejected')} className="flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-300 hover:bg-red-500/30 rounded-lg text-sm transition border border-red-500/30">
                      <X size={16} /> Rejeter
                    </button>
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
