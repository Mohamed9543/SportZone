// src/components/Products.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart } from 'lucide-react';
import { API_BASE_URL } from '../services/api';

const Products = ({ products = [], loading = false, title = "Nos Produits", subtitle = "Découvrez notre sélection de produits de sport de qualité" }) => {
  if (loading) {
    return (
      <section className="py-16 bg-gray-50 dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
              {title}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              {subtitle}
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="bg-white dark:bg-gray-900 rounded-xl shadow-lg overflow-hidden animate-pulse">
                <div className="h-48 bg-gray-300 dark:bg-gray-700"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!products.length) {
    return (
      <section className="py-16 bg-gray-50 dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 flex items-center justify-center">
              <ShoppingCart className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
              Aucun produit disponible
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto mb-8">
              Aucun produit n'a été trouvé dans la base de données.
              {window.location.pathname === '/' && " Les produits vedettes apparaîtront ici."}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/shop"
                className="inline-block px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-full hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105"
              >
                Visiter la boutique
              </Link>
              {window.location.pathname !== '/' && (
                <button
                  onClick={() => window.location.reload()}
                  className="inline-block px-8 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
                >
                  Actualiser
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const Stars = ({ rating }) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    return (
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <Star 
            key={i} 
            className={`w-4 h-4 ${i < fullStars 
              ? 'fill-yellow-400 text-yellow-400' 
              : i === fullStars && hasHalfStar 
                ? 'fill-yellow-400 text-yellow-400 fill-half' 
                : 'text-gray-300 dark:text-gray-600'}`} 
          />
        ))}
        <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">
          ({rating.toFixed(1)})
        </span>
      </div>
    );
  };

  // Fonction améliorée pour obtenir l'URL complète de l'image
  const getFullImageUrl = (imageUrl) => {
    if (!imageUrl || imageUrl === 'undefined' || imageUrl === 'null') {
      return '';
    }
    
    // Supprimer les guillemets s'ils existent
    let cleanUrl = imageUrl.replace(/^['"]|['"]$/g, '');
    
    // Si l'image commence par /uploads, ajouter l'URL du serveur
    if (cleanUrl.startsWith('/uploads')) {
      return `${API_BASE_URL}${cleanUrl}`;
    }
    
    // Si c'est déjà une URL complète (http ou https)
    if (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')) {
      return cleanUrl;
    }
    
    // Si c'est juste un chemin relatif, ajouter le serveur
    if (cleanUrl.startsWith('uploads/')) {
      return `${API_BASE_URL}/${cleanUrl}`;
    }
    
    // Sinon retourner l'URL telle quelle
    return cleanUrl;
  };

  // Fonction robuste pour obtenir l'image d'un produit
  const getProductImage = (product) => {
    console.log('Processing product:', product.name, product);
    
    // 1. Vérifier la propriété image directe
    if (product.image) {
      const url = getFullImageUrl(product.image);
      if (url) return url;
    }
    
    // 2. Vérifier si le produit a un tableau d'images
    if (product.images && Array.isArray(product.images)) {
      // Parcourir toutes les images
      for (const img of product.images) {
        if (!img) continue;
        
        // Si l'image est une string
        if (typeof img === 'string') {
          const url = getFullImageUrl(img);
          if (url) return url;
        }
        // Si l'image est un objet avec une propriété url
        else if (typeof img === 'object' && img.url) {
          const url = getFullImageUrl(img.url);
          if (url) return url;
        }
        // Si l'image est un objet avec une propriété image
        else if (typeof img === 'object' && img.image) {
          const url = getFullImageUrl(img.image);
          if (url) return url;
        }
      }
    }
    
    // 3. Vérifier si images est une string JSON
    if (product.images && typeof product.images === 'string') {
      try {
        const parsedImages = JSON.parse(product.images);
        if (Array.isArray(parsedImages)) {
          for (const img of parsedImages) {
            if (!img) continue;
            
            if (typeof img === 'string') {
              const url = getFullImageUrl(img);
              if (url) return url;
            } else if (typeof img === 'object' && img.url) {
              const url = getFullImageUrl(img.url);
              if (url) return url;
            }
          }
        }
      } catch (e) {
        console.log('Failed to parse images string:', e);
      }
    }
    
    // 4. Image par défaut selon la catégorie
    const defaultImages = {
      Musculation: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&auto=format&fit=crop&q=80',
      Football: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&auto=format&fit=crop&q=80',
      Basketball: 'https://images.unsplash.com/photo-1544919982-b61976a0d7ed?w=800&auto=format&fit=crop&q=80',
      Natation: 'https://images.unsplash.com/photo-1560090995-01632a28895b?w=800&auto=format&fit=crop&q=80',
      'Non catégorisé': 'https://images.unsplash.com/photo-1536922246289-88c42f957773?w=800&auto=format&fit=crop&q=80'
    };
    
    const category = product.category || product.cat || 'Non catégorisé';
    return defaultImages[category] || defaultImages['Non catégorisé'];
  };

  // Fonction pour obtenir l'ID du produit
  const getProductId = (product) => {
    return product._id || product.id || `product-${Math.random().toString(36).substr(2, 9)}`;
  };

  return (
    <section className="py-16 bg-gray-50 dark:bg-gray-800">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
            {title}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            {subtitle}
          </p>
          <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            {products.length} produit{products.length !== 1 ? 's' : ''} disponible{products.length !== 1 ? 's' : ''}
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => {
            const productId = getProductId(product);
            const imageUrl = getProductImage(product);
            const category = product.category || product.cat || 'Non catégorisé';
            const productName = product.name || 'Produit sans nom';
            const price = typeof product.price === 'number' ? product.price : 
                         typeof product.price === 'string' ? parseFloat(product.price) : 0;
            
            console.log(`Product ${productId}:`, { imageUrl, category, name: productName });
            
            return (
              <div key={productId} className="group bg-white dark:bg-gray-900 rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
                {product.isFeatured && (
                  <span className="absolute top-3 left-3 z-10 px-3 py-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-black text-xs font-bold rounded-full">
                    ⭐ Vedette
                  </span>
                )}
                
                {product.stock <= 0 && (
                  <span className="absolute top-3 right-3 z-10 px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
                    Rupture
                  </span>
                )}
                
                {product.stock > 0 && product.stock <= 5 && (
                  <span className="absolute top-3 right-3 z-10 px-3 py-1 bg-orange-500 text-white text-xs font-bold rounded-full">
                    Stock limité
                  </span>
                )}
                
                <Link to={`/product/${productId}`}>
                  <div className="h-48 overflow-hidden relative">
                    <img 
                      src={imageUrl}
                      alt={productName}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        console.error('Image failed to load:', imageUrl);
                        e.target.src = 'https://images.unsplash.com/photo-1536922246289-88c42f957773?w=800&auto=format&fit=crop&q=80';
                      }}
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                </Link>
                
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-300 rounded">
                      {category}
                    </span>
                    {product.stock > 0 ? (
                      <span className="text-xs text-green-600 dark:text-green-400">
                        {product.stock} en stock
                      </span>
                    ) : (
                      <span className="text-xs text-red-600 dark:text-red-400">
                        Rupture de stock
                      </span>
                    )}
                  </div>
                  
                  <Link to={`/product/${productId}`}>
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2 line-clamp-1 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition">
                      {productName}
                    </h3>
                  </Link>
                  
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
                    {product.shortDescription || 
                     (product.description ? product.description.substring(0, 100) + '...' : 'Produit de qualité')}
                  </p>
                  
                  <div className="flex items-center mb-4">
                    <Stars rating={product.rating || 4.5} />
                    <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                      ({product.reviewsCount || product.reviews || '0'} avis)
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                        {price.toLocaleString()} DT
                      </span>
                      {product.compareAtPrice && (
                        <span className="text-sm text-gray-500 dark:text-gray-400 line-through ml-2">
                          {product.compareAtPrice.toLocaleString()} DT
                        </span>
                      )}
                    </div>
                    
                    <div className="flex gap-2">
                      <Link 
                        to={`/product/${productId}`}
                        className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-colors text-sm font-medium"
                      >
                        Voir détails
                      </Link>
                      
                      <button 
                        onClick={() => {
                          // Fonction addToCart à implémenter
                          console.log('Add to cart:', productName);
                          alert(`${productName} ajouté au panier!`);
                        }}
                        disabled={product.stock <= 0}
                        className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm font-medium border border-gray-200 dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {product.stock > 0 ? '+ Panier' : 'Indisponible'}
                      </button>
                    </div>
                  </div>
                  
                  {product.brand && (
                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        Marque: <span className="font-medium text-gray-700 dark:text-gray-300">{product.brand}</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        
        {products.length >= 8 && (
          <div className="text-center mt-12">
            <Link 
              to="/shop"
              className="inline-block px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-full hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105 shadow-lg"
            >
              Voir tous les produits ({products.length}+)
            </Link>
          </div>
        )}
        
        {products.length === 0 && (
          <div className="text-center mt-12">
            <div className="inline-block p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
              <p className="text-yellow-700 dark:text-yellow-300 text-sm">
                ℹ️ Les produits sont chargés depuis la base de données. 
                Si vous ne voyez aucun produit, assurez-vous que le serveur backend est en cours d'exécution.
              </p>
              <div className="mt-3 flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm transition"
                >
                  Actualiser la page
                </button>
                <a
                  href={`${API_BASE_URL}/health`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm transition"
                >
                  Vérifier le serveur
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .fill-half {
          background: linear-gradient(to right, #fbbf24 50%, #d1d5db 50%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        @media (prefers-color-scheme: dark) {
          .fill-half {
            background: linear-gradient(to right, #fbbf24 50%, #374151 50%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
        }
      `}</style>
    </section>
  );
};

export default Products;