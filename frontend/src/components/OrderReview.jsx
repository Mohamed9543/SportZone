import React from 'react';
import { CheckCircle2 } from 'lucide-react';

const SHIPPING_LABELS = { standard: 'Livraison standard', express: 'Livraison express', pickup: 'Retrait en magasin' };
const PAYMENT_LABELS = { card: 'Carte bancaire', cash: 'Paiement à la livraison' };

const OrderReview = ({ cart, formData, shippingMethod, paymentMethod, totals, onConfirm, onBack, isSubmitting }) => {
  const { subtotal, discount, shipping, tax, total } = totals;

  return (
    <div className="min-h-screen bg-black py-20">
      <div className="max-w-2xl mx-auto px-6">
        <div className="bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 p-8">
          <h2 className="text-3xl font-bold text-white mb-2">Confirmation de commande</h2>
          <p className="text-gray-400 mb-8">Vérifiez les détails avant de valider</p>

          <div className="space-y-6 mb-8">
            <div className="bg-gray-900/50 rounded-xl p-5 border border-gray-700">
              <h3 className="text-sm font-semibold text-gray-400 mb-3">Livraison</h3>
              <p className="text-white font-medium">{formData.firstName} {formData.lastName}</p>
              <p className="text-gray-400 text-sm">{formData.address}, {formData.city} {formData.zipCode}</p>
              <p className="text-gray-400 text-sm">{formData.phone} · {formData.email}</p>
              <p className="text-blue-400 text-sm mt-2">{SHIPPING_LABELS[shippingMethod]}</p>
            </div>

            <div className="bg-gray-900/50 rounded-xl p-5 border border-gray-700">
              <h3 className="text-sm font-semibold text-gray-400 mb-3">Paiement</h3>
              <p className="text-white font-medium">{PAYMENT_LABELS[paymentMethod]}</p>
            </div>

            <div className="bg-gray-900/50 rounded-xl p-5 border border-gray-700">
              <h3 className="text-sm font-semibold text-gray-400 mb-3">Articles ({cart.length})</h3>
              <ul className="space-y-2">
                {cart.map((item) => (
                  <li key={`${item.id}_${item.size || ''}_${item.color || ''}`} className="flex justify-between text-gray-300 text-sm">
                    <span>{item.name}{item.size ? ` (${item.size})` : ''} × {item.quantity}</span>
                    <span>{(item.price * item.quantity).toLocaleString()} DT</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gray-900/50 rounded-xl p-5 border border-gray-700 space-y-2">
              <div className="flex justify-between text-gray-300"><span>Sous-total</span><span>{subtotal.toLocaleString()} DT</span></div>
              {discount > 0 && <div className="flex justify-between text-green-400"><span>Réduction</span><span>-{discount.toLocaleString()} DT</span></div>}
              <div className="flex justify-between text-gray-300"><span>Livraison</span><span>{shipping === 0 ? 'Gratuite' : `${shipping} DT`}</span></div>
              <div className="flex justify-between text-gray-300"><span>TVA (19%)</span><span>{tax.toFixed(2)} DT</span></div>
              <div className="flex justify-between font-bold text-xl text-white pt-2 border-t border-gray-700">
                <span>Total</span><span>{total.toFixed(2)} DT</span>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-6 border-t border-gray-700">
            <button type="button" onClick={onBack} disabled={isSubmitting} className="px-8 py-4 border border-gray-600 text-gray-300 rounded-xl font-semibold hover:bg-gray-700 transition-all duration-200">
              ← Retour
            </button>
            <button
              onClick={onConfirm}
              disabled={isSubmitting}
              className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:scale-105 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 shadow-lg disabled:opacity-60"
            >
              <CheckCircle2 className="w-5 h-5" />
              {isSubmitting ? 'Validation...' : 'Confirmer la commande'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderReview;
