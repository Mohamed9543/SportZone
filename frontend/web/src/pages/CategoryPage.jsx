// src/pages/CategoryPage.jsx — page générique par sport, utilisée à la fois par
// /category/:categoryName et par les routes /sport/* (avec une catégorie fixée).
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { ShoppingCart, Star, ArrowLeft, Filter, Package, Truck, Shield, TrendingUp, Sparkles } from 'lucide-react';
import { toast } from 'react-toastify';
import { fetchProducts } from '../services/products';
import { resolveImageUrl } from '../services/api';

const CATEGORY_CONFIG = {
  Football: {
    title: 'Football', description: 'Équipements et accessoires de football professionnels',
    gradient: 'from-green-600 to-green-800', icon: '⚽',
    subcategories: ['Ballons', 'Chaussures', 'Équipement gardien', 'Vêtements', 'Accessoires'],
  },
  Basketball: {
    title: 'Basketball', description: 'Matériel de basketball et équipements de jeu',
    gradient: 'from-orange-500 to-orange-700', icon: '🏀',
    subcategories: ['Ballons', 'Chaussures', 'Équipements terrain', 'Vêtements', 'Accessoires'],
  },
  Natation: {
    title: 'Natation', description: 'Équipements de natation et accessoires aquatiques',
    gradient: 'from-sky-400 to-sky-600', icon: '🏊',
    subcategories: ['Lunettes', 'Combinaisons', 'Bonnets', 'Palmes', 'Accessoires'],
  },
  Musculation: {
    title: 'Musculation & Gym', description: 'Matériel de musculation et fitness professionnel',
    gradient: 'from-gray-800 to-black', icon: '🏋️',
    subcategories: ['Haltères', 'Barre de musculation', 'Banc de musculation', 'Machines', 'Accessoires'],
  },
  Running: {
    title: 'Running', description: 'Tout pour la course à pied, du footing au marathon',
    gradient: 'from-red-500 to-rose-700', icon: '🏃',
    subcategories: ['Chaussures', 'Vêtements', 'Montres GPS', 'Accessoires'],
  },
  Cyclisme: {
    title: 'Cyclisme', description: 'Vélos, équipements et accessoires cyclistes',
    gradient: 'from-yellow-500 to-amber-700', icon: '🚴',
    subcategories: ['Vélos', 'Casques', 'Vêtements', 'Accessoires'],
  },
};

const ProductCard = ({ product, onAddToCart, navigate }) => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 group">
    <div className="relative h-48 overflow-hidden">
      <img
        src={product.image || resolveImageUrl(product.images?.[0]?.url)}
        alt={product.name}
        loading="lazy"
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
      />
      {product.isFeatured && (
        <span className="absolute top-3 left-3 px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full">POPULAIRE</span>
      )}
      <span className={`absolute top-3 right-3 px-3 py-1 ${product.stock > 0 ? 'bg-green-500' : 'bg-red-500'} text-white text-xs font-bold rounded-full`}>
        {product.stock > 0 ? 'EN STOCK' : 'RUPTURE'}
      </span>
    </div>
    <div className="p-5">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-base font-bold text-gray-800 dark:text-white line-clamp-1">{product.name}</h3>
        <div className="flex items-center gap-1 flex-shrink-0 ml-2">
          <Star size={14} className="text-yellow-500 fill-current" />
          <span className="text-gray-600 dark:text-gray-300 text-sm">{(product.rating || 0).toFixed(1)}</span>
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-800 dark:text-white mb-4">{product.price?.toLocaleString()} DT</p>
      <div className="flex gap-2">
        <button
          onClick={() => onAddToCart(product)}
          disabled={(product.stock || 0) === 0}
          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
            (product.stock || 0) === 0
              ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:scale-105'
          }`}
        >
          <ShoppingCart size={16} /> Ajouter
        </button>
        <button
          onClick={() => navigate(`/product/${product._id}`)}
          className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition text-sm"
        >
          Voir
        </button>
      </div>
    </div>
  </div>
);

const ProductRow = ({ title, icon: Icon, products, onAddToCart, navigate, emptyText }) => (
  <div className="mb-12">
    <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
      <Icon className="w-6 h-6" /> {title}
    </h2>
    {products.length > 0 ? (
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {products.map((p) => <ProductCard key={p._id} product={p} onAddToCart={onAddToCart} navigate={navigate} />)}
      </div>
    ) : (
      <p className="text-gray-500 dark:text-gray-400 italic">{emptyText}</p>
    )}
  </div>
);

const CategoryPage = ({ category: fixedCategory }) => {
  const { categoryName } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useShop();

  const categoryName_ = fixedCategory || categoryName;
  const config = CATEGORY_CONFIG[categoryName_] || CATEGORY_CONFIG['Musculation'];

  const [loading, setLoading] = useState(true);
  const [popular, setPopular] = useState([]);
  const [newest, setNewest] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [total, setTotal] = useState(0);
  const [subcategory, setSubcategory] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [popularData, newestData, filteredData] = await Promise.all([
        fetchProducts({ category: categoryName_, sort: 'rating', limit: 4 }),
        fetchProducts({ category: categoryName_, sort: 'newest', limit: 4 }),
        fetchProducts({
          category: categoryName_,
          subcategory: subcategory || undefined,
          sort: sortBy || undefined,
          inStock: inStockOnly ? 'true' : undefined,
          limit: 24,
        }),
      ]);
      setPopular(popularData.products || []);
      setNewest(newestData.products || []);
      setFiltered(filteredData.products || []);
      setTotal(filteredData.total || 0);
    } catch (error) {
      console.error('❌ Erreur chargement produits sport:', error);
      toast.error('Impossible de charger les produits');
    } finally {
      setLoading(false);
    }
  }, [categoryName_, subcategory, sortBy, inStockOnly]);

  useEffect(() => {
    window.scrollTo(0, 0);
    load();
  }, [load]);

  const handleAddToCart = (product) => {
    if (!product.stock) return;
    addToCart({
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.image || resolveImageUrl(product.images?.[0]?.url),
      category: product.category,
      brand: product.brand,
      quantity: 1,
    });
    toast.success(`${product.name} ajouté au panier`);
  };

  const resetFilters = () => {
    setSubcategory('');
    setSortBy('');
    setInStockOnly(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero spécifique au sport */}
      <div className={`bg-gradient-to-br ${config.gradient} py-16`}>
        <div className="container mx-auto px-4">
          <button onClick={() => navigate('/')} className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6 transition">
            <ArrowLeft size={20} /> Retour à l'accueil
          </button>
          <div className="flex items-center gap-4 mb-4">
            <span className="text-4xl">{config.icon}</span>
            <h1 className="text-4xl md:text-5xl font-bold text-white">{config.title}</h1>
          </div>
          <p className="text-white/80 text-lg max-w-2xl mb-6">{config.description}</p>
          <div className="flex flex-wrap gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 text-white">
              <span className="font-semibold">{total}</span> produit{total > 1 ? 's' : ''}
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 text-white flex items-center gap-2">
              <Truck size={16} /> Livraison gratuite dès 100 DT
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 text-white flex items-center gap-2">
              <Shield size={16} /> Garantie qualité
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <ProductRow title="Produits populaires" icon={Star} products={popular} onAddToCart={handleAddToCart} navigate={navigate} emptyText="Aucun produit populaire pour le moment." />
            <ProductRow title="Nouveautés" icon={Sparkles} products={newest} onAddToCart={handleAddToCart} navigate={navigate} emptyText="Aucune nouveauté pour le moment." />

            {/* Filtres spécifiques au sport */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                  <Filter size={20} /> Tous les produits {config.title}
                </h3>
                <button onClick={resetFilters} className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Réinitialiser</button>
              </div>
              <div className="flex flex-wrap gap-3 mb-4">
                <button
                  onClick={() => setSubcategory('')}
                  className={`px-4 py-2 rounded-full text-sm transition ${!subcategory ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                >
                  Tout
                </button>
                {config.subcategories.map((sub) => (
                  <button
                    key={sub}
                    onClick={() => setSubcategory(sub)}
                    className={`px-4 py-2 rounded-full text-sm transition ${subcategory === sub ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white text-sm"
                >
                  <option value="">Trier par : pertinence</option>
                  <option value="price-asc">Prix croissant</option>
                  <option value="price-desc">Prix décroissant</option>
                  <option value="rating">Meilleures notes</option>
                  <option value="newest">Plus récent</option>
                  <option value="bestselling">Meilleures ventes</option>
                </select>
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                  <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} className="w-4 h-4 accent-blue-600" />
                  En stock seulement
                </label>
              </div>
            </div>

            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {filtered.map((product) => (
                  <ProductCard key={product._id} product={product} onAddToCart={handleAddToCart} navigate={navigate} />
                ))}
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 text-center mb-12">
                <Package size={40} className="text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Aucun produit trouvé</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">Essayez de modifier vos filtres ou explorez toute la boutique.</p>
                <Link to="/shop" className="inline-block px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:scale-105 transition">
                  Voir toute la boutique
                </Link>
              </div>
            )}

            {popular.length > 0 && (
              <ProductRow
                title="Complétez votre équipement"
                icon={TrendingUp}
                products={[...popular].reverse()}
                onAddToCart={handleAddToCart}
                navigate={navigate}
                emptyText=""
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;
