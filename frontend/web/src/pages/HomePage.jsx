import React, { useState, useEffect } from 'react';
import Hero from '../components/Hero';
import Banner from '../components/Banner/Banner';
import Category from '../components/Category/Category';
import Products from '../components/Products';
import Services from '../components/Services/Services';
import RecommendedProducts from '../components/RecommendedProducts';
import { API_BASE_URL } from '../services/api';

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [backendStatus, setBackendStatus] = useState('checking');

  // Produits de démonstration (fallback)
  const DEMO_FEATURED_PRODUCTS = [
    {
      _id: 'demo_1',
      id: 'demo_1',
      name: 'Haltères réglables 2-24kg',
      price: 1190,
      images: [{ url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&auto=format&fit=crop&q=80' }],
      shortDescription: 'Haltères professionnelles réglables de 2 à 24kg avec système rapide.',
      description: 'Parfait pour la musculation à domicile.',
      category: 'Musculation',
      cat: 'Musculation',
      sub: 'Haltères',
      rating: 4.8,
      reviewsCount: 127,
      stock: 15,
      isFeatured: true,
      brand: 'SportZone'
    },
    {
      _id: 'demo_2',
      id: 'demo_2',
      name: 'Ballon Ligue 1 2025',
      price: 450,
      images: [{ url: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&auto=format&fit=crop&q=80' }],
      shortDescription: 'Ballon officiel de la Ligue 1 saison 2025.',
      description: 'Approuvé par les professionnels.',
      category: 'Football',
      cat: 'Football',
      sub: 'Ballons',
      rating: 5.0,
      reviewsCount: 89,
      stock: 25,
      isFeatured: true,
      brand: 'SportZone'
    },
    {
      _id: 'demo_3',
      id: 'demo_3',
      name: 'Lunettes de natation pro',
      price: 189,
      images: [{ url: 'https://images.unsplash.com/photo-1560090995-01632a28895b?w=800&auto=format&fit=crop&q=80' }],
      shortDescription: 'Lunettes anti-buée avec protection UV.',
      description: 'Confort et visibilité optimale.',
      category: 'Natation',
      cat: 'Natation',
      sub: 'Lunettes',
      rating: 4.6,
      reviewsCount: 56,
      stock: 42,
      isFeatured: true,
      brand: 'SportZone'
    }
  ];

  useEffect(() => {
    window.scrollTo(0, 0);
    checkBackendStatus();
  }, []);

  const checkBackendStatus = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      if (response.ok) {
        const data = await response.json();
        setBackendStatus('online');
        console.log('✅ Backend connecté:', data);
        fetchFeaturedProducts();
      } else {
        setBackendStatus('offline');
        setError('Le backend n\'est pas disponible. Vérifiez que le serveur est en cours d\'exécution sur http://localhost:5001');
        // Fallback immédiat aux produits démo
        setFeaturedProducts(DEMO_FEATURED_PRODUCTS);
        setLoading(false);
      }
    } catch (error) {
      console.error('❌ Erreur connexion backend:', error);
      setBackendStatus('offline');
      setError('Impossible de se connecter au serveur. Assurez-vous que le backend est démarré.');
      // Fallback aux produits démo
      setFeaturedProducts(DEMO_FEATURED_PRODUCTS);
      setLoading(false);
    }
  };

  const fetchFeaturedProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 Chargement des produits en vedette...');
      
      // Option 1: Essayer /api/products/featured
      let response = await fetch(`${API_BASE_URL}/api/products/featured?_=${Date.now()}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      
      // Si /api/products/featured échoue, essayer /api/all-products et filtrer
      if (!response.ok) {
        console.log('⚠️ /api/products/featured non disponible, tentative avec /api/all-products');
        response = await fetch(`${API_BASE_URL}/api/all-products?_=${Date.now()}`, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });
      }
      
      console.log('📥 Statut de la réponse:', response.status);
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      const data = await response.json();
      console.log(`📊 Données reçues:`, data);
      
      let productsToShow = [];
      
      if (data.success && data.products) {
        // Si on a appelé /api/products/featured, utiliser directement les produits
        if (response.url.includes('/products/featured')) {
          productsToShow = data.products;
        } 
        // Si on a appelé /api/all-products, filtrer pour garder seulement les produits featured
        else if (response.url.includes('/all-products')) {
          productsToShow = data.products.filter(p => p.isFeatured).slice(0, 4); // Prendre max 4 produits featured
        }
        
        console.log(`✅ ${productsToShow.length} produits en vedette trouvés`);
        
        const formattedProducts = productsToShow.map(product => {
          // Gérer l'image
          let imageUrl = '';
          
          // 1. Vérifier product.images
          if (product.images && product.images.length > 0) {
            if (typeof product.images[0] === 'string') {
              imageUrl = product.images[0];
            } else if (product.images[0].url) {
              imageUrl = product.images[0].url;
            }
          }
          
          // 2. Vérifier product.image direct
          if (!imageUrl && product.image) {
            imageUrl = product.image;
          }
          
          // 3. Ajouter l'URL du serveur si nécessaire
          if (imageUrl && imageUrl.startsWith('/uploads')) {
            imageUrl = `${API_BASE_URL}${imageUrl}`;
          }
          
          // 4. Image par défaut si aucune
          if (!imageUrl) {
            const defaultImages = {
              Musculation: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&auto=format&fit=crop&q=80',
              Football: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&auto=format&fit=crop&q=80',
              Basketball: 'https://images.unsplash.com/photo-1544919982-b61976a0d7ed?w=800&auto=format&fit=crop&q=80',
              Natation: 'https://images.unsplash.com/photo-1560090995-01632a28895b?w=800&auto=format&fit=crop&q=80'
            };
            imageUrl = defaultImages[product.category || product.cat] || 
                      'https://images.unsplash.com/photo-1536922246289-88c42f957773?w=800&auto=format&fit=crop&q=80';
          }
          
          return {
            _id: product._id || product.id,
            id: product._id || product.id,
            name: product.name || 'Produit sans nom',
            price: parseFloat(product.price) || 0,
            images: [{ url: imageUrl }],
            image: imageUrl,
            shortDescription: product.shortDescription || 
                             (product.description ? product.description.substring(0, 100) + '...' : 'Produit de qualité'),
            description: product.description || '',
            category: product.category || product.cat || 'Non catégorisé',
            cat: product.category || product.cat || 'Non catégorisé',
            sub: product.subcategory || product.sub || 'Non spécifié',
            rating: parseFloat(product.rating) || 4.5,
            reviewsCount: product.reviewsCount || product.reviews || 0,
            reviews: product.reviewsCount || product.reviews || 0,
            stock: parseInt(product.stock) || 0,
            isFeatured: product.isFeatured || false,
            brand: product.brand || 'SportZone'
          };
        });
        
        console.log(`✅ ${formattedProducts.length} produits formatés chargés`);
        
        // S'assurer qu'on a au moins 3 produits
        if (formattedProducts.length >= 3) {
          setFeaturedProducts(formattedProducts);
        } else {
          console.log(`⚠️ Seulement ${formattedProducts.length} produits trouvés, ajout de produits démo`);
          const combinedProducts = [...formattedProducts, ...DEMO_FEATURED_PRODUCTS.slice(0, 3 - formattedProducts.length)];
          setFeaturedProducts(combinedProducts);
        }
      } else {
        console.log('⚠️ Format de données invalide, utilisation des produits démo');
        setFeaturedProducts(DEMO_FEATURED_PRODUCTS);
      }
    } catch (error) {
      console.error('❌ Erreur chargement produits:', error.message);
      setError(`Impossible de charger les produits: ${error.message}`);
      // Fallback aux produits démo
      console.log('⚠️ Utilisation des produits de démonstration');
      setFeaturedProducts(DEMO_FEATURED_PRODUCTS);
    } finally {
      setLoading(false);
    }
  };

  const bannerData = {
    discount: "OFFRE LIMITÉE",
    title: "VENTE",
    title2: "ÉTÉ 2024",
    title3: "JUSQU'À 70% DE RÉDUCTION",
    title4: "Préparez-vous pour la saison avec notre collection premium de sportswear",
    date: "Valable jusqu'au : 31 Août 2024",
    category: "summer",
    buttonText: "Acheter maintenant"
  };

  return (
    <div className="bg-white dark:bg-gray-900 transition-colors duration-300">
      <Hero />
      <Banner data={bannerData} />
      <Category />
      
      {/* Statut backend (optionnel - commenté pour un design plus épuré) */}
      {/* 
      <div className="container mx-auto px-4">
        <div className={`mb-4 p-3 rounded-lg text-sm ${backendStatus === 'online' ? 'bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-300' : 'bg-yellow-50 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'}`}>
          <div className="flex items-center">
            <div className={`w-2 h-2 rounded-full mr-2 ${backendStatus === 'online' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
            <span>
              {backendStatus === 'online'
                ? '✅ Produits en temps réel'
                : '⚠️ Mode démonstration'}
            </span>
          </div>
        </div>
      </div>
      */}

      {error && backendStatus === 'offline' && (
        <div className="container mx-auto px-4 py-8">
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 dark:bg-yellow-900/20 dark:border-yellow-600">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-lg font-medium text-yellow-800 dark:text-yellow-300">Mode hors ligne</h3>
                <p className="mt-2 text-sm text-yellow-700 dark:text-yellow-300">{error}</p>
                <button 
                  onClick={checkBackendStatus} 
                  className="mt-4 px-4 py-2 bg-yellow-600 text-white rounded-lg text-sm hover:bg-yellow-700 transition"
                >
                  Réessayer la connexion
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toujours afficher les produits (réels ou démo) */}
      <Products
        products={featuredProducts}
        loading={loading}
        title="Produits en Vedette"
        subtitle={backendStatus === 'online'
          ? "Découvrez notre sélection de produits les plus populaires"
          : "Découvrez notre sélection de produits"}
      />

      <div className="container mx-auto px-4 py-8 bg-black">
        <RecommendedProducts />
      </div>

      <Services />
    </div>
  );
};

export default HomePage;