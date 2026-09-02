import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { fetchProductById } from '../services/products';
import { resolveImageUrl } from '../services/api';

const RecentlyViewed = ({ exclude }) => {
  const ids = useRecentlyViewed().filter((id) => id !== exclude);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (ids.length === 0) {
      setProducts([]);
      return;
    }
    let cancelled = false;
    Promise.all(ids.slice(0, 6).map((id) => fetchProductById(id).catch(() => null))).then((results) => {
      if (!cancelled) setProducts(results.filter(Boolean));
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(',')]);

  if (products.length === 0) return null;

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Clock className="w-5 h-5 text-gray-400" />
        <h2 className="text-xl font-bold text-white">Vus récemment</h2>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {products.map((p) => (
          <Link key={p._id} to={`/product/${p._id}`} className="flex-shrink-0 w-32 group">
            <div className="h-32 w-32 rounded-xl overflow-hidden bg-gray-900 border border-gray-800 group-hover:border-purple-500/50 transition">
              <img src={p.image || resolveImageUrl(p.images?.[0]?.url)} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
            </div>
            <p className="text-xs text-gray-400 mt-2 truncate">{p.name}</p>
            <p className="text-sm text-purple-400 font-bold">{p.price.toLocaleString()} DT</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default RecentlyViewed;
