import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Menu, Home, Store, Info, Phone, UserCircle, Tag } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useShop } from '../context/ShopContext';
import NotificationBell from './NotificationBell';
import LanguageSwitcher from './LanguageSwitcher';

const Navbar = () => {
  const { t } = useTranslation();
  const { user: currentUser, logout: shopLogout, cartCount } = useShop();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const isLoggedIn = !!currentUser;

  const handleLogout = () => {
    shopLogout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <>
      <nav className="bg-black/95 backdrop-blur-2xl border-b border-blue-500/30 sticky top-0 z-50 shadow-2xl shadow-blue-900/20">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-center py-5">
            <Link to="/" className="flex items-center gap-4 group" onClick={() => setMobileMenuOpen(false)}>
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full animate-pulse shadow-lg shadow-blue-500/50 group-hover:scale-110 transition-transform duration-300" />
                <div className="absolute inset-2 bg-black rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold text-white">SZ</span>
                </div>
              </div>
              <span className="text-3xl font-black bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent tracking-tight">
                SportZone
              </span>
            </Link>

            <ul className="hidden lg:flex items-center space-x-10">
              <li>
                <Link to="/" className="flex items-center gap-2 text-lg font-medium text-gray-300 hover:text-blue-400 transition duration-300 group">
                  <Home className="w-5 h-5 group-hover:scale-110 transition" />
                  {t('nav.home')}
                </Link>
              </li>
              <li>
                <Link to="/shop" className="flex items-center gap-2 text-lg font-medium text-gray-300 hover:text-blue-400 transition duration-300 group">
                  <Store className="w-5 h-5 group-hover:scale-110 transition" />
                  {t('nav.shop')}
                </Link>
              </li>
              <li>
                <Link to="/promotions" className="flex items-center gap-2 text-lg font-medium text-red-400 hover:text-red-300 transition duration-300 group">
                  <Tag className="w-5 h-5 group-hover:scale-110 transition" />
                  {t('nav.promotions')}
                </Link>
              </li>
              <li>
                <Link to="/about" className="flex items-center gap-2 text-lg font-medium text-gray-300 hover:text-blue-400 transition duration-300 group">
                  <Info className="w-5 h-5 group-hover:scale-110 transition" />
                  {t('nav.about')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="flex items-center gap-2 text-lg font-medium text-gray-300 hover:text-blue-400 transition duration-300 group">
                  <Phone className="w-5 h-5 group-hover:scale-110 transition" />
                  {t('nav.contact')}
                </Link>
              </li>
            </ul>

            <div className="flex items-center space-x-6">
              <LanguageSwitcher className="hidden sm:block" />
              <Link
                to="/cart"
                className="relative group"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={`${t('nav.cart')}${cartCount > 0 ? ` (${t('cart.itemCount', { count: cartCount })})` : ''}`}
              >
                <div className="p-3 bg-gray-900/80 rounded-full border border-gray-800 hover:border-blue-500 transition-all duration-300 group-hover:scale-110">
                  <ShoppingCart className="w-6 h-6 text-gray-300 group-hover:text-blue-400 transition" aria-hidden="true" />
                </div>
                {cartCount > 0 && (
                  <span aria-hidden="true" className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-red-500 to-pink-600 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg animate-pulse">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </Link>

              {isLoggedIn && <NotificationBell />}

              {isLoggedIn && currentUser ? (
                <div className="hidden lg:flex items-center space-x-5">
                  <div className="relative group">
                    <Link to="/info-profile" className="flex items-center space-x-3 hover:opacity-90 transition">
                      <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-blue-500 shadow-lg shadow-blue-500/40 group-hover:border-purple-500 transition">
                        {currentUser.avatar || currentUser.avatarUrl ? (
                          <img
                            src={currentUser.avatar || currentUser.avatarUrl}
                            alt="Avatar"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = `https://ui-avatars.com/api/?name=${currentUser.firstName || currentUser.email}&background=4F46E5&color=fff`;
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center text-white font-bold text-xl">
                            {(currentUser.firstName?.charAt(0) || currentUser.email?.charAt(0) || 'S').toUpperCase()}
                          </div>
                        )}
                      </div>
                      <span className="hidden md:block text-lg font-medium text-gray-200">
                        {currentUser.firstName || currentUser.email?.split('@')[0] || t('nav.athlete')}
                      </span>
                    </Link>
                    
                    <div className="absolute top-full right-0 mt-3 w-56 bg-gray-900/95 backdrop-blur-xl border border-gray-800 rounded-2xl shadow-2xl shadow-blue-900/30 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                      <div className="p-4 border-b border-gray-800">
                        <p className="text-white font-semibold">{currentUser.firstName} {currentUser.lastName}</p>
                        <p className="text-gray-400 text-sm truncate">{currentUser.email}</p>
                      </div>
                      <div className="p-2">
                        <Link 
                          to="/info-profile" 
                          className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white transition"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <UserCircle className="w-5 h-5" />
                          <span>{t('nav.profile')}</span>
                        </Link>
                        <Link 
                          to="/orders" 
                          className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white transition"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <ShoppingCart className="w-5 h-5" />
                          <span>{t('nav.orders')}</span>
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 hover:text-red-300 transition mt-2"
                        >
                          <LogOut className="w-5 h-5" />
                          <span>{t('nav.logout')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="hidden lg:block px-7 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-bold text-lg hover:scale-105 active:scale-95 transition shadow-2xl shadow-purple-500/50"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('nav.login')}
                </Link>
              )}

              <button
                className="lg:hidden p-2 rounded-lg hover:bg-gray-800/50 transition"
                onClick={toggleMobileMenu}
                aria-label={mobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
                aria-expanded={mobileMenuOpen}
              >
                <Menu className="w-7 h-7 text-gray-300" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-20 z-40">
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          
          <div className="absolute top-0 right-0 w-80 h-full bg-gray-900/95 backdrop-blur-2xl border-l border-blue-500/30 shadow-2xl shadow-blue-900/30 overflow-y-auto">
            <div className="p-8">
              {isLoggedIn && currentUser && (
                <div className="mb-8 pb-8 border-b border-gray-800">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-3 border-blue-500 shadow-lg">
                      {currentUser.avatar || currentUser.avatarUrl ? (
                        <img
                          src={currentUser.avatar || currentUser.avatarUrl}
                          alt="Avatar"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = `https://ui-avatars.com/api/?name=${currentUser.firstName || currentUser.email}&background=4F46E5&color=fff`;
                          }}
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center text-white font-bold text-2xl">
                          {(currentUser.firstName?.charAt(0) || currentUser.email?.charAt(0) || 'M').toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-xl font-bold text-white">
                        {currentUser.firstName || currentUser.email?.split('@')[0]}
                      </p>
                      <p className="text-gray-400 text-sm">{currentUser.email}</p>
                    </div>
                  </div>
                </div>
              )}

              <ul className="space-y-4 mb-8">
                <li>
                  <Link 
                    to="/" 
                    className="flex items-center gap-4 p-4 rounded-xl text-lg font-medium text-gray-300 hover:bg-gray-800/50 hover:text-white transition"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Home className="w-6 h-6" />
                    {t('nav.home')}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/shop"
                    className="flex items-center gap-4 p-4 rounded-xl text-lg font-medium text-gray-300 hover:bg-gray-800/50 hover:text-white transition"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Store className="w-6 h-6" />
                    {t('nav.shop')}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/promotions"
                    className="flex items-center gap-4 p-4 rounded-xl text-lg font-medium text-red-400 hover:bg-gray-800/50 hover:text-red-300 transition"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Tag className="w-6 h-6" />
                    {t('nav.promotions')}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about"
                    className="flex items-center gap-4 p-4 rounded-xl text-lg font-medium text-gray-300 hover:bg-gray-800/50 hover:text-white transition"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Info className="w-6 h-6" />
                    {t('nav.about')}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="flex items-center gap-4 p-4 rounded-xl text-lg font-medium text-gray-300 hover:bg-gray-800/50 hover:text-white transition"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Phone className="w-6 h-6" />
                    {t('nav.contact')}
                  </Link>
                </li>
                <li>
                  <LanguageSwitcher className="sm:hidden" />
                </li>
                {isLoggedIn && currentUser && (
                  <>
                    <li>
                      <Link 
                        to="/info-profile" 
                        className="flex items-center gap-4 p-4 rounded-xl text-lg font-medium text-gray-300 hover:bg-gray-800/50 hover:text-white transition"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <UserCircle className="w-6 h-6" />
                        {t('nav.profile')}
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/orders"
                        className="flex items-center gap-4 p-4 rounded-xl text-lg font-medium text-gray-300 hover:bg-gray-800/50 hover:text-white transition"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <ShoppingCart className="w-6 h-6" />
                        {t('nav.orders')}
                      </Link>
                    </li>
                  </>
                )}
              </ul>

              <div className="space-y-4">
                {isLoggedIn ? (
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-red-600 to-pink-700 rounded-xl font-bold text-lg hover:scale-105 active:scale-95 transition shadow-lg shadow-red-500/30"
                  >
                    <LogOut className="w-6 h-6" />
                    {t('nav.logout')}
                  </button>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="block px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-bold text-lg text-center hover:scale-105 active:scale-95 transition shadow-2xl shadow-purple-500/50"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {t('nav.login')}
                    </Link>
                    <Link
                      to="/signup"
                      className="block px-6 py-4 bg-gradient-to-r from-green-600 to-teal-600 rounded-xl font-bold text-lg text-center hover:scale-105 active:scale-95 transition shadow-2xl shadow-teal-500/50"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {t('nav.signup')}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;