import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Star, Filter, X, ShoppingCart, Eye, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useShop } from '../context/ShopContext';
import { fetchProducts } from '../services/products';
import { resolveImageUrl } from '../services/api';

const CATEGORIES = ['Toutes', 'Musculation', 'Football', 'Basketball', 'Natation'];
const PAGE_SIZE = 12;

const Stars = ({ rating }) => (
  <div className="flex gap-1">
    {[...Array(5)].map((_, i) => (
      <Star key={i} className={`w-4 h-4 ${i < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}`} />
    ))}
  </div>
);

export default function Shop() {
  const { t } = useTranslation();
  const { addToCart } = useShop();

  const SORT_OPTIONS = [
    { value: '', label: t('shop.sortRelevance') },
    { value: 'price-asc', label: t('shop.sortPriceAsc') },
    { value: 'price-desc', label: t('shop.sortPriceDesc') },
    { value: 'newest', label: t('shop.sortNewest') },
    { value: 'bestselling', label: t('shop.sortBestselling') },
    { value: 'rating', label: t('shop.sortRating') },
  ];

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Toutes');
  const [brand, setBrand] = useState('');
  const [priceRange, setPriceRange] = useState([0, 5000]);
  const [minRating, setMinRating] = useState(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [knownBrands, setKnownBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Debounce la recherche texte
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProducts({
        search: search || undefined,
        category: category !== 'Toutes' ? category : undefined,
        brand: brand || undefined,
        minPrice: priceRange[0] || undefined,
        maxPrice: priceRange[1] || undefined,
        minRating: minRating || undefined,
        inStock: inStockOnly ? 'true' : undefined,
        sort: sort || undefined,
        page,
        limit: PAGE_SIZE,
      });
      setProducts(data.products || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
      setKnownBrands((prev) => {
        const brands = new Set(prev);
        (data.products || []).forEach((p) => p.brand && brands.add(p.brand));
        return Array.from(brands).sort();
      });
    } catch (err) {
      console.error('❌ Erreur chargement produits:', err);
      setError(t('shop.loadError'));
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, brand, priceRange, minRating, inStockOnly, sort, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAddToCart = (product) => {
    if (!product.stock || product.stock === 0) return;
    addToCart({
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.image || resolveImageUrl(product.images?.[0]?.url),
      category: product.category,
      brand: product.brand,
      quantity: 1,
    });
  };

  const resetFilters = () => {
    setCategory('Toutes');
    setBrand('');
    setPriceRange([0, 5000]);
    setMinRating(null);
    setInStockOnly(false);
    setPage(1);
  };

  const [minPrice, maxPrice] = priceRange;

  return (
    <div className="min-h-screen bg-black text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-4">
            <div>
              <h1 className="text-4xl sm:text-5xl font-black bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                {t('shop.title')}
              </h1>
              <p className="text-gray-400 mt-2">{t('shop.productsAvailable', { count: total })}</p>
            </div>
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-72">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t('shop.searchPlaceholder')}
                  className="w-full pl-11 pr-4 py-3 bg-gray-900/90 border border-blue-500/20 rounded-full focus:border-blue-500 outline-none transition"
                />
              </div>
              <select
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); }}
                className="px-4 py-3 bg-gray-900/90 border border-blue-500/20 rounded-full outline-none focus:border-blue-500 transition"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <button
                onClick={() => setDrawerOpen(true)}
                className="flex items-center gap-3 px-6 py-3 bg-gray-900/90 backdrop-blur-xl rounded-full border border-blue-500/30 hover:border-blue-400 transition group whitespace-nowrap"
              >
                <Filter className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                <span className="font-medium hidden sm:inline">{t('shop.filters')}</span>
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm">{error}</div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-6"></div>
            <h2 className="text-2xl font-bold">{t('shop.loading')}</h2>
          </div>
        ) : products.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((p) => (
                <div key={p._id} className="group relative bg-gray-900/80 backdrop-blur-xl rounded-3xl overflow-hidden border border-blue-500/10 hover:border-blue-500/40 transition-all hover:-translate-y-2 duration-300">
                  {p.isFeatured && (
                    <span className="absolute top-4 left-4 z-10 px-3 py-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-black text-xs font-bold rounded-full shadow-lg">⭐ {t('shop.popular')}</span>
                  )}
                  <div className="h-64 bg-gradient-to-br from-gray-800 to-black flex items-center justify-center overflow-hidden relative">
                    <img
                      src={p.image || resolveImageUrl(p.images?.[0]?.url)}
                      alt={p.name}
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700"
                      loading="lazy"
                    />
                    <span className="absolute bottom-4 left-4 text-xs font-medium px-3 py-1 bg-black/70 backdrop-blur-sm rounded-full border border-white/20">{p.category}</span>
                  </div>
                  <div className="p-5 space-y-3">
                    <p className="text-xs text-purple-400 font-medium">{p.subcategory}</p>
                    <h3 className="text-lg font-bold line-clamp-1 group-hover:text-blue-400 transition">{p.name}</h3>
                    <p className="text-sm text-gray-400 line-clamp-2">{p.shortDescription}</p>
                    <div className="flex items-center gap-3">
                      <Stars rating={p.rating || 0} />
                      <span className="text-xs text-gray-500">{(p.rating || 0).toFixed(1)} ({p.reviewsCount || 0})</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-3">
                      <div>
                        {p.compareAtPrice > p.price ? (
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold">{p.price.toLocaleString()} DT</span>
                            <span className="text-sm text-gray-500 line-through">{p.compareAtPrice.toLocaleString()} DT</span>
                          </div>
                        ) : (
                          <span className="text-2xl font-bold">{p.price.toLocaleString()} DT</span>
                        )}
                        {p.stock > 0 ? (
                          <p className={`text-xs ${p.stock <= 5 ? 'text-orange-400' : 'text-green-400'}`}>
                            {p.stock <= 5 ? t('shop.lowStock', { count: p.stock }) : t('shop.inStock', { count: p.stock })}
                          </p>
                        ) : (
                          <p className="text-xs text-red-400">{t('shop.outOfStock')}</p>
                        )}
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto">
                        <Link
                          to={`/product/${p._id}`}
                          className="flex-1 sm:flex-none px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl text-sm font-medium text-center hover:scale-105 transition flex items-center justify-center gap-2"
                        >
                          <Eye size={16} /> {t('shop.view')}
                        </Link>
                        <button
                          onClick={() => handleAddToCart(p)}
                          disabled={p.stock === 0}
                          className="flex-1 sm:flex-none px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-xl text-sm transition border border-gray-700 flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          <ShoppingCart size={16} /> {t('shop.addToCart')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 bg-gray-900 border border-gray-800 rounded-xl disabled:opacity-40 hover:border-blue-500 transition"
                >
                  {t('shop.previous')}
                </button>
                <span className="px-4 text-gray-400">{t('shop.pageOf', { page, total: totalPages })}</span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 bg-gray-900 border border-gray-800 rounded-xl disabled:opacity-40 hover:border-blue-500 transition"
                >
                  {t('shop.next')}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20">
            <h3 className="text-2xl text-gray-300 mb-4">{t('shop.noResults')}</h3>
            <button onClick={resetFilters} className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-medium hover:scale-105 transition">
              {t('shop.resetFilters')}
            </button>
          </div>
        )}
      </div>

      {/* Filtres Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setDrawerOpen(false)}></div>
          <div className="relative ml-auto w-full max-w-md bg-gray-900 h-full shadow-2xl overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold">{t('shop.filtersTitle')}</h2>
                <button onClick={() => setDrawerOpen(false)} className="p-2 hover:bg-gray-800 rounded-full">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-4">{t('shop.sport')}</h3>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => { setCategory(cat); setPage(1); }}
                      className={`px-4 py-2 rounded-full transition ${category === cat ? 'bg-blue-600 text-white' : 'bg-gray-800 hover:bg-gray-700'}`}
                    >
                      {t(`shop.categories.${cat}`)}
                    </button>
                  ))}
                </div>
              </div>

              {knownBrands.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-lg font-semibold mb-4">{t('shop.brand')}</h3>
                  <select
                    value={brand}
                    onChange={(e) => { setBrand(e.target.value); setPage(1); }}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl outline-none focus:border-blue-500"
                  >
                    <option value="">{t('shop.allBrands')}</option>
                    {knownBrands.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-4">{t('shop.priceRange', { min: minPrice, max: maxPrice })}</h3>
                <input
                  type="range"
                  min="0"
                  max="5000"
                  step="10"
                  value={maxPrice}
                  onChange={(e) => { setPriceRange([minPrice, parseInt(e.target.value, 10)]); setPage(1); }}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-sm text-gray-400 mt-2">
                  <span>0 DT</span>
                  <span>5000 DT</span>
                </div>
              </div>

              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-4">{t('shop.minRating')}</h3>
                <div className="flex gap-2">
                  {[4, 3, 2, 1].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => { setMinRating(minRating === rating ? null : rating); setPage(1); }}
                      className={`px-4 py-2 rounded-lg flex items-center gap-1 ${minRating === rating ? 'bg-yellow-600' : 'bg-gray-800 hover:bg-gray-700'}`}
                    >
                      <Star className="w-4 h-4 fill-current" />
                      <span>{rating}+</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-8">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => { setInStockOnly(e.target.checked); setPage(1); }}
                    className="w-5 h-5 accent-blue-600"
                  />
                  <span className="text-lg font-medium">{t('shop.availableOnly')}</span>
                </label>
              </div>

              <div className="flex gap-3">
                <button onClick={resetFilters} className="flex-1 py-3 bg-gray-800 rounded-xl font-medium hover:bg-gray-700 transition">
                  {t('shop.reset')}
                </button>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-medium hover:scale-105 transition"
                >
                  {t('shop.apply')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
