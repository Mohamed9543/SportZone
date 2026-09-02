import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Tag, Package } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { fetchProducts } from '../services/products';
import { fetchBundles } from '../services/bundles';
import { resolveImageUrl } from '../services/api';
import { toast } from 'react-toastify';
import CountdownTimer from '../components/CountdownTimer';

export default function Promotions() {
  const { addToCart } = useShop();
  const [products, setProducts] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [productsData, bundlesData] = await Promise.all([
        fetchProducts({ onSale: 'true', sort: 'newest' }),
        fetchBundles().catch(() => []),
      ]);
      setProducts(productsData.products || []);
      setBundles(bundlesData || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (p) => {
    if (!p.stock) return;
    addToCart({ id: p._id, name: p.name, price: p.price, image: p.image || resolveImageUrl(p.images?.[0]?.url), category: p.category, brand: p.brand }, 1);
    toast.success(`${p.name} ajouté au panier`);
  };

  // Ajoute chaque produit du pack au panier, avec un prix réparti proportionnellement
  // à leur valeur d'origine de sorte que le total facturé corresponde au prix du pack.
  const handleAddBundle = (bundle) => {
    const ratio = bundle.originalTotal > 0 ? bundle.price / bundle.originalTotal : 1;
    bundle.products.forEach(({ product, quantity }) => {
      if (!product || !product.isActive) return;
      addToCart(
        {
          id: product._id,
          name: `${product.name} (Pack ${bundle.name})`,
          price: Math.round(product.price * ratio * 100) / 100,
          image: product.image || resolveImageUrl(product.images?.[0]?.url),
        },
        quantity
      );
    });
    toast.success(`Pack "${bundle.name}" ajouté au panier`);
  };

  return (
    <div className="min-h-screen bg-black text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/30 rounded-full mb-4">
            <Tag className="w-4 h-4 text-red-400" />
            <span className="text-red-400 font-medium text-sm">Offres en cours</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black bg-gradient-to-r from-red-400 to-orange-500 bg-clip-text text-transparent mb-3">
            Promotions
          </h1>
          <p className="text-gray-400">Profitez de nos réductions tant qu'elles durent</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-24">
            <div className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {products.length === 0 && bundles.length === 0 ? (
              <div className="text-center py-24">
                <h3 className="text-2xl text-gray-300 mb-4">Aucune promotion active pour le moment</h3>
                <Link to="/shop" className="inline-block px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-medium hover:scale-105 transition">
                  Voir la boutique
                </Link>
              </div>
            ) : (
              <>
                {products.length > 0 && (
                  <div className="mb-16">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Tag className="w-6 h-6 text-red-400" /> Ventes flash</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {products.map((p) => {
                        const discount = Math.round(100 - (p.price / p.compareAtPrice) * 100);
                        return (
                          <div key={p._id} className="group bg-gray-900/80 rounded-3xl overflow-hidden border border-red-500/20 hover:border-red-500/50 transition-all hover:-translate-y-2 duration-300">
                            <div className="relative h-56 bg-gradient-to-br from-gray-800 to-black overflow-hidden">
                              <img src={p.image || resolveImageUrl(p.images?.[0]?.url)} alt={p.name} loading="lazy" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700" />
                              <span className="absolute top-4 left-4 px-3 py-1 bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs font-bold rounded-full shadow-lg">-{discount}%</span>
                              {p.saleEndsAt && (
                                <span className="absolute bottom-4 right-4 px-3 py-1.5 bg-black/80 backdrop-blur-sm rounded-full border border-red-500/30">
                                  <CountdownTimer endDate={p.saleEndsAt} className="text-red-400" />
                                </span>
                              )}
                            </div>
                            <div className="p-5 space-y-3">
                              <h3 className="text-lg font-bold line-clamp-1 group-hover:text-red-400 transition">{p.name}</h3>
                              <div className="flex items-center gap-2">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span className="text-xs text-gray-500">{(p.rating || 0).toFixed(1)}</span>
                              </div>
                              <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-bold text-white">{p.price.toLocaleString()} DT</span>
                                <span className="text-sm text-gray-500 line-through">{p.compareAtPrice.toLocaleString()} DT</span>
                              </div>
                              <div className="flex gap-2 pt-2">
                                <Link to={`/product/${p._id}`} className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-xl text-sm text-center transition border border-gray-700">Voir</Link>
                                <button onClick={() => handleAddToCart(p)} disabled={!p.stock} className="flex-1 px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 rounded-xl text-sm transition flex items-center justify-center gap-2 disabled:opacity-50">
                                  <ShoppingCart size={14} /> Ajouter
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {bundles.length > 0 && (
                  <div>
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Package className="w-6 h-6 text-purple-400" /> Packs sportifs</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {bundles.map((bundle) => (
                        <div key={bundle._id} className="bg-gray-900/80 rounded-3xl overflow-hidden border border-purple-500/20 hover:border-purple-500/50 transition-all p-6">
                          <div className="flex items-center gap-2 mb-3">
                            <h3 className="text-lg font-bold flex-1">{bundle.name}</h3>
                            {bundle.savings > 0 && (
                              <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs font-bold rounded-full">-{bundle.savings.toLocaleString()} DT</span>
                            )}
                          </div>
                          <p className="text-gray-400 text-sm mb-4">{bundle.description}</p>
                          <div className="flex -space-x-3 mb-4">
                            {bundle.products.map(({ product }) => product && (
                              <img
                                key={product._id}
                                src={resolveImageUrl(product.images?.[0]?.url)}
                                alt={product.name}
                                className="w-14 h-14 rounded-xl object-cover border-2 border-gray-900 bg-gray-800"
                                loading="lazy"
                              />
                            ))}
                          </div>
                          <ul className="text-sm text-gray-400 mb-4 space-y-1">
                            {bundle.products.map(({ product, quantity }) => product && (
                              <li key={product._id}>• {quantity} × {product.name}</li>
                            ))}
                          </ul>
                          <div className="flex items-baseline gap-2 mb-4">
                            <span className="text-2xl font-bold text-white">{bundle.price.toLocaleString()} DT</span>
                            {bundle.originalTotal > bundle.price && (
                              <span className="text-sm text-gray-500 line-through">{bundle.originalTotal.toLocaleString()} DT</span>
                            )}
                          </div>
                          <button onClick={() => handleAddBundle(bundle)} className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl text-sm font-medium transition flex items-center justify-center gap-2 hover:scale-105">
                            <ShoppingCart size={16} /> Ajouter le pack au panier
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
