import React, { useState, useEffect } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Trash2, Edit, Star, Filter, RefreshCw, Eye, AlertCircle } from 'lucide-react';
import api from '../services/api';

export default function ListItems() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    loadProducts();
  }, []);

  // Fonction pour obtenir l'URL complète de l'image
  const getFullImageUrl = (imageUrl) => {
    if (!imageUrl) return '';
    
    // Si l'image commence par /uploads, ajouter l'URL du serveur
    if (imageUrl.startsWith('/uploads')) {
      return `http://localhost:5001${imageUrl}`;
    }
    
    // Sinon retourner l'URL telle quelle
    return imageUrl;
  };

  // Fonction pour obtenir l'image d'un produit
  const getProductImage = (product) => {
    // 1. Vérifier si le produit a des images
    if (product.images && product.images.length > 0) {
      const firstImage = product.images[0];
      
      // Si c'est un objet avec une propriété url
      if (firstImage && firstImage.url) {
        return getFullImageUrl(firstImage.url);
      }
      
      // Si c'est une string directe
      if (typeof firstImage === 'string') {
        return getFullImageUrl(firstImage);
      }
    }
    
    // 2. Vérifier la propriété image directe
    if (product.image) {
      return getFullImageUrl(product.image);
    }
    
    // 3. Image par défaut selon la catégorie
    return getDefaultImage(product.category || product.cat);
  };

  const getDefaultImage = (category) => {
    const images = {
      Musculation: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&auto=format&fit=crop&q=80',
      Football: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=400&auto=format&fit=crop&q=80',
      Basketball: 'https://images.unsplash.com/photo-1544919982-b61976a0d7ed?w=400&auto=format&fit=crop&q=80',
      Natation: 'https://images.unsplash.com/photo-1560090995-01632a28895b?w=400&auto=format&fit=crop&q=80',
      Accessoires: 'https://images.unsplash.com/photo-1536922246289-88c42f957773?w=400&auto=format&fit=crop&q=80',
      Vêtements: 'https://images.unsplash.com/photo-1599085924360-8e3d4954c430?w=400&auto=format&fit=crop&q=80'
    };
    return images[category] || 'https://images.unsplash.com/photo-1536922246289-88c42f957773?w=400&auto=format&fit=crop&q=80';
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      console.log('🔄 Chargement des produits depuis le backend...');
      
      const response = await api.get('/all-products');

      if (response.status === 200) {
        const data = response.data;
        console.log('📥 Données reçues:', data);

        if (data.success && data.products) {
          const formattedProducts = data.products.map(product => {
            const imageUrl = getProductImage(product);
            
            return {
              id: product._id,
              productName: product.name,
              description: product.description || product.shortDescription,
              price: product.price,
              category: product.category,
              subcategory: product.subcategory,
              images: [{ url: imageUrl }], // Format standardisé
              bestseller: product.isFeatured,
              stock: product.stock || 0,
              rating: product.rating || 4.5,
              status: product.status || 'active',
              date: product.createdAt ? new Date(product.createdAt).toLocaleDateString() : new Date().toLocaleDateString()
            };
          });
          
          setProducts(formattedProducts);
          setFilteredProducts(formattedProducts);
          setSource('database');
          return;
        }
      }
      
      // Fallback vers données de démo
      console.log('⚠️  Utilisation des données de démo');
      const demoProducts = getDemoProducts();
      setProducts(demoProducts);
      setFilteredProducts(demoProducts);
      setSource('demo');
      
    } catch (error) {
      console.error('❌ Erreur chargement produits:', error);
      toast.error('Erreur de connexion au serveur');
      const demoProducts = getDemoProducts();
      setProducts(demoProducts);
      setFilteredProducts(demoProducts);
      setSource('demo');
    } finally {
      setLoading(false);
    }
  };

  const getDemoProducts = () => {
    return [
      {
        id: 'demo_1',
        productName: 'Haltères réglables 2-24kg',
        description: 'Haltères professionnelles réglables',
        price: 1190,
        category: 'Musculation',
        subcategory: 'Haltères',
        images: [{ 
          url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&auto=format&fit=crop&q=80' 
        }],
        bestseller: true,
        stock: 15,
        rating: 4.8,
        status: 'active',
        date: '2024-01-15'
      },
      {
        id: 'demo_2',
        productName: 'Ballon Ligue 1 2025',
        description: 'Ballon officiel Ligue 1',
        price: 450,
        category: 'Football',
        subcategory: 'Ballons',
        images: [{ 
          url: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=400&auto=format&fit=crop&q=80' 
        }],
        bestseller: true,
        stock: 25,
        rating: 5.0,
        status: 'active',
        date: '2024-01-14'
      },
      {
        id: 'demo_3',
        productName: 'Lunettes de natation Arena',
        description: 'Lunettes professionnelles anti-buée',
        price: 189,
        category: 'Natation',
        subcategory: 'Lunettes',
        images: [{ 
          url: 'https://images.unsplash.com/photo-1560090995-01632a28895b?w=400&auto=format&fit=crop&q=80' 
        }],
        bestseller: false,
        stock: 42,
        rating: 4.6,
        status: 'active',
        date: '2024-01-13'
      }
    ];
  };

  const handleDelete = async (id, productName) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer le produit "${productName}" ?\n\nCette action est irréversible.`)) {
      return;
    }

    try {
      setDeletingId(id); // Montrer l'indicateur de chargement
      
      // En mode démo, simuler la suppression
      if (source === 'demo') {
        setTimeout(() => {
          const updatedProducts = products.filter(product => product.id !== id);
          setProducts(updatedProducts);
          setFilteredProducts(updatedProducts);
          setDeletingId(null);
          toast.success('Produit supprimé (mode démo)');
        }, 500);
        return;
      }

      // En mode base de données, appeler l'API DELETE avec l'ID spécifique
      console.log(`🗑️  Tentative de suppression du produit ${id} (${productName})`);
      
      const result = (await api.delete(`/products/${id}`)).data;
      console.log('✅ Réponse suppression:', result);

      if (result.success) {
        const updatedProducts = products.filter(product => product.id !== id);
        setProducts(updatedProducts);
        setFilteredProducts(updatedProducts);
        toast.success(`✅ Produit "${productName}" supprimé avec succès !`);
      } else {
        toast.error(`❌ ${result.error || 'Erreur lors de la suppression'}`);
      }
    } catch (error) {
      console.error('❌ Erreur connexion:', error);
      if (error.response?.status === 403) {
        toast.error("❌ Accès refusé : vous n'êtes pas autorisé à supprimer ce produit.");
      } else {
        toast.error('❌ Erreur de connexion au serveur. Vérifiez que le backend est démarré.');
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleViewProduct = (id) => {
    toast.info(`Voir le produit ${id} (fonctionnalité à venir)`);
    // Ici vous pourriez naviguer vers une page de détails
    // navigate(`/product/${id}`);
  };

  const handleFilter = () => {
    let filtered = products;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.subcategory.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredProducts(filtered);
  };

  useEffect(() => {
    handleFilter();
  }, [selectedCategory, searchTerm, products]);

  const categories = ['all', 'Musculation', 'Football', 'Basketball', 'Natation', 'Accessoires', 'Vêtements'];

  if (loading) {
    return (
      <div className="min-h-screen" style={{
        background: 'linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 50%, #16213e 100%)',
      }}>
        
        <div className="ml-72 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
              <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-6"></div>
              <h2 className="text-2xl font-bold text-white mb-2">Chargement des produits...</h2>
              <p className="text-gray-400">Connexion au serveur</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer position="top-right" theme="dark" />
      <div className="min-h-screen" style={{
        background: 'linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 50%, #16213e 100%)',
      }}>
        
        <div className="ml-72 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h1 className="text-3xl font-black text-white mb-2">Inventaire des Produits</h1>
                  <p className="text-white/70">
                    <span className="px-2 py-1 bg-gradient-to-r from-purple-500 to-blue-500 rounded-md text-sm">
                      {products.length} produits
                    </span>
                    <span className="mx-2">•</span>
                    <span className={`px-2 py-1 rounded-md text-sm ${source === 'database' ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                      {source === 'database' ? 'Base de données' : 'Mode démo'}
                    </span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (window.confirm('Êtes-vous sûr de vouloir rafraîchir la liste ?')) {
                        loadProducts();
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-xl text-white transition"
                  >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    {loading ? 'Chargement...' : 'Actualiser'}
                  </button>
                  
                  {source === 'demo' && (
                    <button
                      onClick={() => {
                        toast.warning('Vous êtes en mode démo. Démarrez le backend pour utiliser la base de données.');
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-xl text-white transition"
                    >
                      <AlertCircle size={16} />
                      Mode Démo
                    </button>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-4 gap-4 mt-6">
                <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-4 hover:border-purple-500/50 transition-colors">
                  <p className="text-white/70 text-sm mb-1">Produits Totaux</p>
                  <p className="text-2xl font-bold text-white">{products.length}</p>
                </div>
                <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-4 hover:border-yellow-500/50 transition-colors">
                  <p className="text-white/70 text-sm mb-1">Produits Vedettes</p>
                  <p className="text-2xl font-bold text-white">
                    {products.filter(p => p.bestseller).length}
                  </p>
                </div>
                <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-4 hover:border-green-500/50 transition-colors">
                  <p className="text-white/70 text-sm mb-1">Catégories</p>
                  <p className="text-2xl font-bold text-white">
                    {[...new Set(products.map(p => p.category))].length}
                  </p>
                </div>
                <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-4 hover:border-blue-500/50 transition-colors">
                  <p className="text-white/70 text-sm mb-1">Prix Moyen</p>
                  <p className="text-2xl font-bold text-white">
                    {products.length > 0 
                      ? `${Math.round(products.reduce((acc, p) => acc + p.price, 0) / products.length).toLocaleString()} DT`
                      : '0 DT'}
                  </p>
                </div>
              </div>
            </div>

            {/* Filtres */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-6 mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Filter size={20} /> Filtres et Recherche
                </h2>
                <span className="text-white/50 text-sm">
                  {filteredProducts.length} produit(s) correspondant(s)
                </span>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Rechercher un produit..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-3 text-white/50 hover:text-white"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-5 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat} className="bg-gray-800">
                      {cat === 'all' ? 'Toutes les catégories' : cat}
                    </option>
                  ))}
                </select>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedCategory('all');
                      setSearchTerm('');
                    }}
                    className="flex-1 px-5 py-3 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 transition hover:border-white/30 flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Réinitialiser
                  </button>
                  
                  <button
                    onClick={loadProducts}
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transition flex items-center justify-center"
                    title="Actualiser la liste"
                  >
                    <RefreshCw size={18} />
                  </button>
                </div>
              </div>
            </div>

            {/* Tableau */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left p-6 text-white font-bold">Produit</th>
                      <th className="text-left p-6 text-white font-bold">Catégorie</th>
                      <th className="text-left p-6 text-white font-bold">Prix</th>
                      <th className="text-left p-6 text-white font-bold">Stock</th>
                      <th className="text-left p-6 text-white font-bold">Statut</th>
                      <th className="text-left p-6 text-white font-bold">Date d'ajout</th>
                      <th className="text-left p-6 text-white font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map((product) => (
                        <tr key={product.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="p-6">
                            <div className="flex items-center gap-4">
                              {product.images && product.images[0] ? (
                                <div className="relative">
                                  <img
                                    src={product.images[0].url}
                                    alt={product.productName}
                                    className="w-16 h-16 rounded-xl object-cover border border-white/10"
                                    onError={(e) => {
                                      console.error(`Erreur image: ${product.images[0].url}`);
                                      e.target.src = getDefaultImage(product.category);
                                    }}
                                  />
                                  {product.bestseller && (
                                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center">
                                      <Star size={10} className="text-black" />
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-600/20 border border-white/10 flex items-center justify-center">
                                  <span className="text-white/50 text-xs">Pas d'image</span>
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="text-white font-medium mb-1 truncate">{product.productName}</p>
                                <p className="text-white/50 text-sm line-clamp-1">
                                  {product.description?.substring(0, 60) || 'Aucune description'}...
                                </p>
                                <p className="text-white/30 text-xs mt-1">{product.subcategory}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-6">
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-300 border border-purple-500/30">
                              {product.category}
                            </span>
                          </td>
                          <td className="p-6">
                            <span className="text-white font-bold text-lg">{product.price.toLocaleString()} DT</span>
                          </td>
                          <td className="p-6">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              product.stock > 20 
                                ? 'bg-green-500/20 text-green-300 border border-green-500/30' 
                                : product.stock > 5
                                ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                                : product.stock > 0
                                ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                                : 'bg-red-500/20 text-red-300 border border-red-500/30'
                            }`}>
                              {product.stock > 0 ? `${product.stock} unités` : 'Rupture'}
                            </span>
                          </td>
                          <td className="p-6">
                            <div className="flex flex-col gap-1">
                              {product.bestseller ? (
                                <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-300 border border-yellow-500/30">
                                  <Star size={12} /> Vedette
                                </span>
                              ) : (
                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-500/20 text-gray-300 border border-gray-500/30">
                                  Standard
                                </span>
                              )}
                              <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                                product.status === 'active' 
                                  ? 'bg-green-500/20 text-green-300' 
                                  : 'bg-gray-500/20 text-gray-300'
                              }`}>
                                {product.status === 'active' ? 'Actif' : 'Inactif'}
                              </span>
                            </div>
                          </td>
                          <td className="p-6 text-white/70 text-sm">
                            {product.date}
                          </td>
                          <td className="p-6">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleViewProduct(product.id)}
                                className="p-2 rounded-lg bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 transition border border-blue-500/30 hover:border-blue-500/50"
                                title="Voir détails"
                              >
                                <Eye size={16} />
                              </button>
                              <button
                                onClick={() => toast.info('Fonction d\'édition bientôt disponible!')}
                                className="p-2 rounded-lg bg-green-500/20 text-green-300 hover:bg-green-500/30 transition border border-green-500/30 hover:border-green-500/50"
                                title="Modifier"
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={() => handleDelete(product.id, product.productName)}
                                disabled={deletingId === product.id}
                                className="p-2 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 transition border border-red-500/30 hover:border-red-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Supprimer définitivement"
                              >
                                {deletingId === product.id ? (
                                  <div className="w-4 h-4 border-2 border-red-300 border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                  <Trash2 size={16} />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="p-12 text-center">
                          <div className="text-white/50">
                            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-500/10 to-blue-500/10 flex items-center justify-center">
                              <Filter size={32} className="text-white/30" />
                            </div>
                            <p className="text-lg mb-2">Aucun produit trouvé</p>
                            <p className="text-sm mb-6">Essayez de modifier vos filtres ou ajoutez de nouveaux produits</p>
                            <div className="flex gap-3 justify-center">
                              <button
                                onClick={() => {
                                  setSelectedCategory('all');
                                  setSearchTerm('');
                                }}
                                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition"
                              >
                                Réinitialiser les filtres
                              </button>
                              <button
                                onClick={loadProducts}
                                className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition border border-white/20"
                              >
                                Recharger
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              
              {/* Footer du tableau */}
              <div className="border-t border-white/10 p-4 flex justify-between items-center">
                <div className="text-white/50 text-sm">
                  Affichage de <span className="text-white font-medium">{filteredProducts.length}</span> sur <span className="text-white font-medium">{products.length}</span> produits
                </div>
                <div className="text-white/50 text-sm">
                  Source: <span className={`font-medium ${source === 'database' ? 'text-green-400' : 'text-yellow-400'}`}>
                    {source === 'database' ? 'Base de données' : 'Mode démo'}
                  </span>
                </div>
              </div>
            </div>
            
            {/* Note importante */}
            {source === 'demo' && (
              <div className="mt-6 p-4 bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border border-yellow-500/30 rounded-xl">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-yellow-300 font-medium mb-1">Mode Démo Activé</h4>
                    <p className="text-yellow-400/80 text-sm">
                      Vous visualisez des données de démo. Pour utiliser la base de données réelle, assurez-vous que le backend est démarré sur http://localhost:5001
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}