import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Star, ShoppingCart } from 'lucide-react';
import { toast } from 'react-toastify';
import { useShop } from '../context/ShopContext';
import { fetchRecommendations } from '../services/products';
import { resolveImageUrl } from '../services/api';

const RecommendedProducts = ({ title = 'Recommandé pour vous', exclude = [], limit = 4, className = '' }) => {
  const { addToCart, user } = useShop();
  const [products, setProducts] = useState([]);
  const [personalized, setPersonalized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchRecommendations({ limit, exclude })
      .then((data) => {
        if (cancelled) return;
        setProducts(data.products || []);
        setPersonalized(data.personalized);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, exclude.join(',')]);

  const handleAddToCart = (p) => {
    if (!p.stock) return;
    addToCart({ id: p._id, name: p.name, price: p.price, image: p.image || resolveImageUrl(p.images?.[0]?.url), category: p.category, brand: p.brand }, 1);
    toast.success(`${p.name} ajouté au panier`);
  };

  if (!loading && products.length === 0) return null;

  return (
    <div className={className}>
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="w-6 h-6 text-purple-400" />
        <h2 className="text-2xl font-bold text-white">{personalized ? title : 'Nos coups de cœur'}</h2>
      </div>
      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((p) => (
            <div key={p._id} className="group bg-gray-900/80 rounded-2xl overflow-hidden border border-gray-800 hover:border-purple-500/50 transition-all">
              <Link to={`/product/${p._id}`} className="block h-40 overflow-hidden">
                <img src={p.image || resolveImageUrl(p.images?.[0]?.url)} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              </Link>
              <div className="p-4">
                <p className="text-sm font-medium text-white truncate mb-1">{p.name}</p>
                <div className="flex items-center gap-1 mb-2">
                  <Star size={12} className="fill-yellow-400 text-yellow-400" />
                  <span className="text-xs text-gray-500">{(p.rating || 0).toFixed(1)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-purple-400 font-bold text-sm">{p.price.toLocaleString()} DT</span>
                  <button onClick={() => handleAddToCart(p)} disabled={!p.stock} className="p-2 bg-blue-600/20 hover:bg-blue-600/40 rounded-lg transition disabled:opacity-40">
                    <ShoppingCart size={14} className="text-blue-300" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecommendedProducts;
