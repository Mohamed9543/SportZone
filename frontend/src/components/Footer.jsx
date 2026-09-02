import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Facebook, 
  Instagram, 
  Twitter, 
  Linkedin, 
  Youtube, 
  Mail, 
  Phone, 
  MapPin, 
  Shield, 
  Truck, 
  Zap,
  CreditCard,
  Headphones,
  Award,
  Globe,
  Heart
} from 'lucide-react';

const Footer = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-b from-gray-900 via-gray-900 to-black text-white shadow-2xl border-t border-gray-800">
      {/* Top section with newsletter */}
      <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 py-10 border-y border-gray-800">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="text-center lg:text-left">
              <h3 className="text-2xl font-bold mb-2 text-white">
                {t('footer.newsletterTitle')}
              </h3>
              <p className="text-gray-300">
                {t('footer.newsletterSubtitle')}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <input
                type="email"
                placeholder={t('footer.emailPlaceholder')}
                className="px-6 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-80"
              />
              <button className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-blue-500/30">
                {t('footer.subscribe')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer content */}
      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">

          {/* Brand column */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full animate-pulse shadow-2xl shadow-blue-500/50" />
                <div className="absolute inset-2 bg-black rounded-full flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">SZ</span>
                </div>
              </div>
              <div>
                <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  SportZone
                </h2>
                <p className="text-gray-400 text-sm mt-1">{t('footer.sloganSince')}</p>
              </div>
            </div>

            <p className="text-gray-300 text-lg leading-relaxed max-w-lg">
              {t('footer.brandDescription')}
            </p>

            {/* Trust badges */}
            <div className="grid grid-cols-2 gap-4 mt-8">
              <div className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-xl border border-gray-700">
                <Shield className="w-5 h-5 text-green-400" />
                <span className="text-sm font-medium">{t('footer.badgeSecurePayment')}</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-xl border border-gray-700">
                <Truck className="w-5 h-5 text-blue-400" />
                <span className="text-sm font-medium">{t('footer.badgeFastShipping')}</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-xl border border-gray-700">
                <Headphones className="w-5 h-5 text-purple-400" />
                <span className="text-sm font-medium">{t('footer.badgeSupport')}</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-xl border border-gray-700">
                <Award className="w-5 h-5 text-yellow-400" />
                <span className="text-sm font-medium">{t('footer.badgeWarranty')}</span>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-xl font-bold mb-6 text-white pb-3 border-b border-gray-700">
              {t('footer.navigation')}
            </h3>
            <ul className="space-y-4">
              <li>
                <Link to="/" className="text-gray-400 hover:text-blue-400 transition flex items-center gap-2 group">
                  <div className="w-1 h-1 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition"></div>
                  {t('nav.home')}
                </Link>
              </li>
              <li>
                <Link to="/shop" className="text-gray-400 hover:text-blue-400 transition flex items-center gap-2 group">
                  <div className="w-1 h-1 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition"></div>
                  {t('nav.shop')}
                </Link>
              </li>
              <li>
                <Link to="/categories" className="text-gray-400 hover:text-blue-400 transition flex items-center gap-2 group">
                  <div className="w-1 h-1 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition"></div>
                  {t('footer.categories')}
                </Link>
              </li>
              <li>
                <Link to="/new-arrivals" className="text-gray-400 hover:text-blue-400 transition flex items-center gap-2 group">
                  <div className="w-1 h-1 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition"></div>
                  {t('footer.newArrivals')}
                </Link>
              </li>
              <li>
                <Link to="/promotions" className="text-gray-400 hover:text-blue-400 transition flex items-center gap-2 group">
                  <div className="w-1 h-1 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition"></div>
                  {t('nav.promotions')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-xl font-bold mb-6 text-white pb-3 border-b border-gray-700">
              {t('footer.support')}
            </h3>
            <ul className="space-y-4">
              <li>
                <Link to="/contact" className="text-gray-400 hover:text-blue-400 transition flex items-center gap-2 group">
                  <div className="w-1 h-1 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition"></div>
                  {t('footer.contactUs')}
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-gray-400 hover:text-blue-400 transition flex items-center gap-2 group">
                  <div className="w-1 h-1 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition"></div>
                  {t('footer.faq')}
                </Link>
              </li>
              <li>
                <Link to="/shipping" className="text-gray-400 hover:text-blue-400 transition flex items-center gap-2 group">
                  <div className="w-1 h-1 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition"></div>
                  {t('footer.shipping')}
                </Link>
              </li>
              <li>
                <Link to="/returns" className="text-gray-400 hover:text-blue-400 transition flex items-center gap-2 group">
                  <div className="w-1 h-1 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition"></div>
                  {t('footer.returns')}
                </Link>
              </li>
              <li>
                <Link to="/tracking" className="text-gray-400 hover:text-blue-400 transition flex items-center gap-2 group">
                  <div className="w-1 h-1 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition"></div>
                  {t('footer.orderTracking')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="text-xl font-bold mb-6 text-white pb-3 border-b border-gray-700">
              {t('footer.contact')}
            </h3>
            <ul className="space-y-5">
              <li className="flex items-start gap-4">
                <div className="p-2 bg-blue-900/30 rounded-lg">
                  <Phone size={18} className="text-blue-400" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">{t('footer.phoneLabel')}</p>
                  <p className="text-white font-medium">+216 29 21 07 27</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="p-2 bg-purple-900/30 rounded-lg">
                  <Mail size={18} className="text-purple-400" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">{t('footer.emailLabel')}</p>
                  <p className="text-white font-medium">contact@sportzone.com</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="p-2 bg-green-900/30 rounded-lg">
                  <MapPin size={18} className="text-green-400" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">{t('footer.addressLabel')}</p>
                  <p className="text-white font-medium">{t('footer.addressValue')}</p>
                </div>
              </li>
            </ul>

            {/* Social media */}
            <div className="mt-8">
              <h4 className="text-lg font-semibold mb-4 text-gray-300">{t('footer.followUs')}</h4>
              <div className="flex gap-3">
                <a href="#" className="p-3 bg-gray-800/50 rounded-xl hover:bg-blue-600 transition-all duration-300 transform hover:scale-110 border border-gray-700 group">
                  <Facebook size={20} className="text-gray-300 group-hover:text-white" />
                </a>
                <a href="#" className="p-3 bg-gray-800/50 rounded-xl hover:bg-gradient-to-r hover:from-pink-600 hover:to-purple-600 transition-all duration-300 transform hover:scale-110 border border-gray-700 group">
                  <Instagram size={20} className="text-gray-300 group-hover:text-white" />
                </a>
                <a href="#" className="p-3 bg-gray-800/50 rounded-xl hover:bg-blue-400 transition-all duration-300 transform hover:scale-110 border border-gray-700 group">
                  <Twitter size={20} className="text-gray-300 group-hover:text-white" />
                </a>
                <a href="#" className="p-3 bg-gray-800/50 rounded-xl hover:bg-blue-700 transition-all duration-300 transform hover:scale-110 border border-gray-700 group">
                  <Linkedin size={20} className="text-gray-300 group-hover:text-white" />
                </a>
                <a href="#" className="p-3 bg-gray-800/50 rounded-xl hover:bg-red-600 transition-all duration-300 transform hover:scale-110 border border-gray-700 group">
                  <Youtube size={20} className="text-gray-300 group-hover:text-white" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom section */}
        <div className="border-t border-gray-800 mt-16 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-gray-400 text-sm">
              <p>© {currentYear} <span className="text-blue-400 font-semibold">SportZone</span>. {t('footer.rights')}</p>
              <p className="mt-2">{t('footer.designedWith')} <Heart className="inline w-4 h-4 text-red-400" /> {t('footer.forAthletes')}</p>
            </div>

            <div className="flex flex-wrap gap-6">
              <Link to="/privacy" className="text-gray-400 hover:text-blue-400 text-sm transition">
                {t('footer.privacy')}
              </Link>
              <Link to="/terms" className="text-gray-400 hover:text-blue-400 text-sm transition">
                {t('footer.terms')}
              </Link>
              <Link to="/cookies" className="text-gray-400 hover:text-blue-400 text-sm transition">
                {t('footer.cookies')}
              </Link>
              <Link to="/legal" className="text-gray-400 hover:text-blue-400 text-sm transition">
                {t('footer.legal')}
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-gray-400 text-sm">{t('footer.securePaymentLabel')}</span>
              <div className="flex gap-2">
                <div className="p-2 bg-gray-800 rounded-lg">
                  <CreditCard className="w-6 h-6 text-gray-300" />
                </div>
                <div className="p-2 bg-gray-800 rounded-lg">
                  <Globe className="w-6 h-6 text-gray-300" />
                </div>
                <div className="p-2 bg-gray-800 rounded-lg">
                  <Shield className="w-6 h-6 text-gray-300" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating back to top button */}
      <button 
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-8 right-8 p-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-2xl hover:shadow-blue-500/50 transition-all duration-300 transform hover:scale-110 z-50 border-2 border-white/20"
      >
        <Zap className="w-6 h-6" />
      </button>
    </footer>
  );
};

export default Footer;
