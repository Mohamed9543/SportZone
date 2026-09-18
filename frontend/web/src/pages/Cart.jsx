import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { Trash2, Plus, Minus, ShoppingBag, AlertCircle, BookmarkPlus, Tag, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { checkStock, validateCoupon } from '../services/orders';
import { resolveImageUrl } from '../services/api';
import RecommendedProducts from '../components/RecommendedProducts';

const SHIPPING_COST = 10;
const FREE_SHIPPING_THRESHOLD = 100;
const TAX_RATE = 0.19;

export default function Cart() {
  const { cart, savedForLater, removeFromCart, updateQuantity, cartTotal, cartCount, clearCart, cartKeyOf, saveForLater, moveToCart, removeSavedForLater } = useShop();
  const navigate = useNavigate();

  const [stockIssues, setStockIssues] = useState([]);
  const [checkingStock, setCheckingStock] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  const shipping = cartTotal > FREE_SHIPPING_THRESHOLD ? 0 : cartTotal > 0 ? SHIPPING_COST : 0;
  const discount = coupon?.discountAmount || 0;
  const tax = Math.max(0, (cartTotal - discount) * TAX_RATE);
  const grandTotal = Math.max(0, cartTotal - discount + shipping + tax);

  const handleRemove = (item) => {
    removeFromCart(cartKeyOf(item));
    toast.success('Article supprimé du panier');
  };

  const handleSaveForLater = (item) => {
    saveForLater(cartKeyOf(item));
    toast.info(`${item.name} enregistré pour plus tard`);
  };

  const handleApplyCoupon = async () => {
    setCouponError('');
    if (!couponInput.trim()) return;
    try {
      const result = await validateCoupon(couponInput.trim(), cartTotal);
      setCoupon({ code: result.coupon.code, discountAmount: result.discountAmount });
      toast.success(`Code promo "${result.coupon.code}" appliqué !`);
    } catch (err) {
      setCoupon(null);
      setCouponError(err.response?.data?.message || 'Code promo invalide');
    }
  };

  const handleProceedToCheckout = async (e) => {
    e.preventDefault();
    if (cartCount === 0) {
      toast.error('Votre panier est vide');
      return;
    }

    setCheckingStock(true);
    try {
      const items = cart.map((item) => ({ productId: item.id, size: item.size, color: item.color, quantity: item.quantity }));
      const { allAvailable, items: results } = await checkStock(items);

      if (!allAvailable) {
        const issues = results.filter((r) => !r.available).map((r) => {
          const cartItem = cart.find((c) => c.id === r.productId && (c.size || null) === (r.size || null));
          return { name: cartItem?.name || 'Article', availableStock: r.availableStock };
        });
        setStockIssues(issues);
        toast.error('Certains articles ne sont plus disponibles en quantité suffisante');
        return;
      }

      setStockIssues([]);
      navigate('/checkout', { state: { coupon } });
    } catch (err) {
      console.error('Erreur vérification stock', err);
      toast.error('Impossible de vérifier le stock. Réessayez.');
    } finally {
      setCheckingStock(false);
    }
  };

  if (cartCount === 0 && savedForLater.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex flex-col items-center justify-center px-6 text-center">
        <div className="mb-8">
          <div className="relative">
            <ShoppingBag className="w-32 h-32 text-gray-700 mb-2" />
            <div className="absolute inset-0 flex items-center justify-center">
              <AlertCircle className="w-16 h-16 text-yellow-500 animate-pulse" />
            </div>
          </div>
        </div>
        <h2 className="text-4xl font-bold text-gray-300 mb-4">Panier vide</h2>
        <p className="text-gray-400 text-lg mb-8 max-w-md">Votre panier est vide. Ajoutez des produits depuis la boutique.</p>
        <Link to="/shop" className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl text-lg font-bold hover:scale-105 transition duration-300 shadow-xl shadow-blue-500/20">
          Explorer la boutique
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <h1 className="text-5xl font-black text-center mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Mon Panier
          </h1>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-gray-400">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              <span>{cartCount} article{cartCount > 1 ? 's' : ''}</span>
            </div>
            {cartCount > 0 && (
              <>
                <div className="hidden sm:block w-1 h-1 bg-gray-700 rounded-full"></div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-white">{formatPrice(cartTotal)}</span>
                  <span className="text-sm">TND</span>
                </div>
                <div className="hidden sm:block w-1 h-1 bg-gray-700 rounded-full"></div>
                <button onClick={clearCart} className="px-4 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg transition flex items-center gap-2 text-sm">
                  <Trash2 size={14} /> Vider le panier
                </button>
              </>
            )}
          </div>
        </div>

        {stockIssues.length > 0 && (
          <div className="mb-8 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
            <p className="text-red-400 font-medium mb-2">Stock insuffisant pour :</p>
            <ul className="text-red-300 text-sm space-y-1">
              {stockIssues.map((issue, i) => (
                <li key={i}>• {issue.name} — {issue.availableStock} disponible(s)</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {cart.map((item) => {
              const key = cartKeyOf(item);
              return (
                <div key={key} className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6 hover:border-purple-600/50 transition-all duration-300 shadow-lg hover:shadow-purple-500/10">
                  <div className="w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-gray-800 to-black border border-gray-700">
                    {item.image ? (
                      <img src={resolveImageUrl(item.image)} alt={item.name} loading="lazy" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-gray-600">{item.name?.charAt(0) || 'P'}</div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 w-full">
                    <div className="mb-2">
                      <h3 className="text-xl font-bold text-white truncate">{item.name}</h3>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        {item.category && <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full border border-blue-500/30">{item.category}</span>}
                        {item.size && <span className="px-3 py-1 bg-gray-700/50 text-gray-300 text-xs rounded-full border border-gray-600">Taille {item.size}</span>}
                        {item.color && <span className="px-3 py-1 bg-gray-700/50 text-gray-300 text-xs rounded-full border border-gray-600">{item.color}</span>}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-4 flex-wrap gap-4">
                      <div className="text-2xl font-bold text-purple-400">{formatPrice(item.price)} TND</div>
                      <div className="flex items-center gap-3">
                        <button onClick={() => updateQuantity(key, item.quantity - 1)} className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-gray-700 transition flex items-center justify-center border border-gray-700" disabled={item.quantity <= 1}>
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-12 text-center font-bold text-lg text-white">{item.quantity}</span>
                        <button onClick={() => updateQuantity(key, item.quantity + 1)} className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:scale-110 transition flex items-center justify-center shadow-lg shadow-blue-500/30">
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-700/50 flex-wrap gap-3">
                      <div className="text-gray-400 text-sm">
                        Sous-total: <span className="text-white font-bold text-lg">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <button onClick={() => handleSaveForLater(item)} className="text-blue-400 hover:text-blue-300 transition flex items-center gap-2 text-sm">
                          <BookmarkPlus size={18} /> Plus tard
                        </button>
                        <button onClick={() => handleRemove(item)} className="text-red-500 hover:text-red-400 transition flex items-center gap-2 text-sm">
                          <Trash2 size={18} /> Supprimer
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {savedForLater.length > 0 && (
              <div className="pt-8">
                <h3 className="text-xl font-bold mb-4 text-gray-300">Enregistré pour plus tard ({savedForLater.length})</h3>
                <div className="space-y-4">
                  {savedForLater.map((item) => {
                    const key = cartKeyOf(item);
                    return (
                      <div key={key} className="bg-gray-900/50 border border-gray-800 rounded-xl p-4 flex items-center gap-4">
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-black flex-shrink-0">
                          {item.image && <img src={resolveImageUrl(item.image)} alt={item.name} loading="lazy" className="w-full h-full object-cover" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{item.name}</p>
                          <p className="text-purple-400 text-sm">{formatPrice(item.price)} TND</p>
                        </div>
                        <button onClick={() => moveToCart(key)} className="px-4 py-2 bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 rounded-lg text-sm transition">
                          Remettre au panier
                        </button>
                        <button onClick={() => removeSavedForLater(key)} className="text-gray-500 hover:text-red-400 transition">
                          <X size={18} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-8">
              <RecommendedProducts title="Vous pourriez aussi aimer" exclude={cart.map((c) => c.id)} />
            </div>
          </div>

          {cartCount > 0 && (
            <div className="lg:col-span-1">
              <div className="sticky top-8 bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl rounded-2xl p-8 border border-purple-800/30 shadow-2xl shadow-purple-900/20">
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Récapitulatif</h2>

                <div className="mb-6">
                  <label htmlFor="cart-coupon" className="text-sm text-gray-400 mb-2 flex items-center gap-2"><Tag size={14} aria-hidden="true" /> Code promo</label>
                  <div className="flex gap-2">
                    <input
                      id="cart-coupon"
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Ex: WELCOME10"
                      aria-describedby={couponError ? 'cart-coupon-error' : undefined}
                      className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm outline-none focus:border-blue-500"
                    />
                    <button onClick={handleApplyCoupon} className="px-4 py-2 bg-blue-600/30 hover:bg-blue-600/50 rounded-lg text-sm transition">Appliquer</button>
                  </div>
                  {couponError && <p id="cart-coupon-error" role="alert" className="text-red-400 text-xs mt-2">{couponError}</p>}
                  {coupon && <p className="text-green-400 text-xs mt-2">Code "{coupon.code}" appliqué : -{formatPrice(coupon.discountAmount)} TND</p>}
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Sous-total</span>
                    <span className="text-xl font-bold text-white">{formatPrice(cartTotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">Réduction</span>
                      <span className="text-green-400 font-bold">-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Livraison</span>
                    <span className="text-green-400 font-bold">{shipping === 0 ? 'Gratuite' : `${SHIPPING_COST} TND`}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">TVA (19%)</span>
                    <span className="text-gray-400">{formatPrice(tax)}</span>
                  </div>
                  <div className="pt-4 border-t border-gray-700">
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold text-white">Total</span>
                      <div className="text-right">
                        <div className="text-3xl font-black bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">{formatPrice(grandTotal)}</div>
                        <p className="text-gray-400 text-sm mt-1">TTC, livraison incluse</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 mt-8">
                  <button
                    onClick={handleProceedToCheckout}
                    disabled={checkingStock}
                    className="block w-full py-4 bg-gradient-to-r from-orange-500 to-pink-600 text-white font-bold rounded-xl hover:scale-105 transition duration-300 text-lg text-center shadow-xl shadow-orange-500/30 disabled:opacity-60"
                  >
                    {checkingStock ? 'Vérification du stock...' : 'Passer la commande'}
                  </button>
                  <Link to="/shop" className="block w-full py-3 bg-gray-800/50 text-gray-300 hover:text-white hover:bg-gray-800 rounded-xl transition duration-300 text-center border border-gray-700">
                    ← Continuer mes achats
                  </Link>
                </div>

                <div className="mt-6 pt-6 border-t border-gray-700/50">
                  <div className="space-y-3 text-sm text-gray-400">
                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500"></div><span>Livraison en 24-48h à Tunis</span></div>
                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500"></div><span>Paiement sécurisé SSL</span></div>
                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-purple-500"></div><span>Retours gratuits sous 30 jours</span></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function formatPrice(price) {
  return new Intl.NumberFormat('fr-TN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(price || 0);
}
