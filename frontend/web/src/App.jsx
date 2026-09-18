import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useShop } from './context/ShopContext';
import ShopProvider from './context/ShopContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';
// Chargée en direct (pas de lazy) : avec le code-splitting, React Router garde l'ancienne
// page affichée (immobile, sans indicateur) tant que ce chunk n'a pas fini de charger,
// ce qui donnait l'impression que la fiche produit s'ouvrait "en bas" d'une autre page.
import ProductDetail from './pages/ProductDetail';

// Pages chargées à la demande (code-splitting) : réduit le bundle initial téléchargé
// au premier chargement, seule la page d'accueil reste dans le bundle principal.
const Shop = lazy(() => import('./pages/Shop'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const TrackingPage = lazy(() => import('./pages/TrackingPage'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Signup = lazy(() => import('./pages/Signup'));
const Login = lazy(() => import('./pages/Login'));
const InfoProfile = lazy(() => import('./pages/InfoProfile'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const Promotions = lazy(() => import('./pages/Promotions'));

// Protection pour les pages privées
const ProtectedRoute = ({ children }) => {
  const { user } = useShop();
  const isAuthenticated = () => {
    const token = localStorage.getItem('sportzone_token') || sessionStorage.getItem('sportzone_token');
    return !!token;
  };
  return user || isAuthenticated() ? children : <Navigate to="/login" replace />;
};

// Page 404
const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-300">
    <div className="text-center">
      <h1 className="text-9xl font-bold text-blue-600 opacity-20 mb-4">404</h1>
      <p className="text-4xl font-bold text-gray-800 mb-6">Page non trouvée</p>
      <p className="text-xl text-gray-600 mb-10">La page que vous cherchez n'existe pas.</p>
      <a
        href="/"
        className="inline-block px-8 py-4 bg-blue-600 text-white text-lg font-bold rounded-lg hover:bg-blue-700 transition-all duration-300"
      >
        Retour à l'accueil
      </a>
    </div>
  </div>
);

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

function App() {
  return (
    <ShopProvider>
      <Router>
        <ScrollToTop />
        <div className="min-h-screen bg-white text-black">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg"
          >
            Aller au contenu principal
          </a>
          <ToastContainer position="top-right" autoClose={3000} theme="dark" />
          <Navbar />
          <main id="main-content" className="flex-grow">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Page d'accueil principale */}
                <Route path="/" element={<HomePage />} />

                {/* Boutique */}
                <Route path="/shop" element={<Shop />} />

                {/* Détail produit */}
                <Route path="/product/:id" element={<ProductDetail />} />

                {/* Panier */}
                <Route path="/cart" element={<Cart />} />

                {/* Checkout */}
                <Route path="/checkout" element={<Checkout />} />

                {/* Tracking */}
                <Route path="/tracking/:orderId" element={<TrackingPage />} />
                <Route path="/tracking" element={<TrackingPage />} />

                {/* Pages sportives par discipline */}
                <Route path="/sport/football" element={<CategoryPage category="Football" />} />
                <Route path="/sport/basketball" element={<CategoryPage category="Basketball" />} />
                <Route path="/sport/swimming" element={<CategoryPage category="Natation" />} />
                <Route path="/sport/gym" element={<CategoryPage category="Musculation" />} />
                <Route path="/sport/running" element={<CategoryPage category="Running" />} />
                <Route path="/sport/cycling" element={<CategoryPage category="Cyclisme" />} />

                {/* Authentification */}
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                {/* Pages protégées */}
                {/* /profile et /info-profile pointaient vers deux pages de compte concurrentes
                    (l'une avec des données 100% fictives) ; /info-profile est la version reliée
                    au vrai backend et devient la page canonique. */}
                <Route path="/profile" element={<Navigate to="/info-profile" replace />} />

                <Route path="/info-profile" element={
                  <ProtectedRoute>
                    <InfoProfile />
                  </ProtectedRoute>
                } />

                {/* Pages publiques */}
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/promotions" element={<Promotions />} />

                {/* Catégories de sport (doit être déclarée avant le catch-all "*") */}
                <Route path="/category/:categoryName" element={<CategoryPage />} />

                {/* Alias : lien "Mes commandes" de la Navbar */}
                <Route path="/orders" element={
                  <ProtectedRoute>
                    <Navigate to="/info-profile" replace />
                  </ProtectedRoute>
                } />

                {/* 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
      </Router>
    </ShopProvider>
  );
}

export default App;
