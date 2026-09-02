import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import CheckoutForm from '../components/CheckoutForm';
import ShippingMethodPage from '../components/ShippingMethodPage';
import PaymentMethodPage from '../components/PaymentMethodPage';
import PaymentPage from '../components/PaymentPage';
import OrderReview from '../components/OrderReview';
import { toast } from 'react-toastify';
import { createOrder } from '../services/orders';
import api from '../services/api';

const STEPS = ['Adresse', 'Livraison', 'Paiement', 'Confirmation'];
const SHIPPING_RATES = { standard: 10, express: 25, pickup: 0 };
const TAX_RATE = 0.19;
const FREE_SHIPPING_THRESHOLD = 100;

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart, clearCart, cartTotal, user } = useShop();

  const coupon = location.state?.coupon || null;

  const [step, setStep] = useState(1); // 1=Adresse 2=Livraison 3=Paiement(+carte) 4=Confirmation
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', phone: '', address: '', city: '', zipCode: '' });
  const [errors, setErrors] = useState({});
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [pickupStore, setPickupStore] = useState(undefined);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [cardData, setCardData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCartLoaded, setIsCartLoaded] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({ ...prev, firstName: user.firstName || '', lastName: user.lastName || '', email: user.email || '', phone: user.phone || '' }));
      api.get('/auth/addresses').then(({ data }) => setSavedAddresses(data.addresses || [])).catch(() => {});
    }
    setIsCartLoaded(true);
  }, [user]);

  useEffect(() => {
    if (isCartLoaded && cart.length === 0 && step === 1) {
      navigate('/cart');
    }
  }, [cart, isCartLoaded, step, navigate]);

  const applyAddress = (addr) => {
    setFormData((prev) => ({
      ...prev,
      firstName: addr.fullName?.split(' ')[0] || prev.firstName,
      lastName: addr.fullName?.split(' ').slice(1).join(' ') || prev.lastName,
      phone: addr.phone || prev.phone,
      address: addr.street || '',
      city: addr.city || '',
      zipCode: addr.zipCode || '',
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'Le prénom est requis';
    if (!formData.lastName.trim()) newErrors.lastName = 'Le nom est requis';
    if (!formData.email.trim()) newErrors.email = "L'email est requis";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email invalide';
    if (!formData.phone.trim()) newErrors.phone = 'Le téléphone est requis';
    if (!formData.address.trim()) newErrors.address = "L'adresse est requise";
    if (!formData.city.trim()) newErrors.city = 'La ville est requise';
    if (!formData.zipCode.trim()) newErrors.zipCode = 'Le code postal est requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleStep1Submit = (e) => {
    e.preventDefault();
    if (validateForm()) setStep(2);
  };

  const handleShippingSubmit = (method, storeId) => {
    setShippingMethod(method);
    setPickupStore(storeId);
    setStep(3);
  };

  const handlePaymentMethodSubmit = (method) => {
    setPaymentMethod(method);
    if (method === 'card') {
      // reste à l'étape 3, mais bascule sur le formulaire carte via cardData=null
      setCardData(undefined);
    } else {
      setStep(4);
    }
  };

  const handleCardSubmit = (data) => {
    setCardData(data);
    setStep(4);
  };

  const totals = (() => {
    const subtotal = cartTotal;
    const discount = coupon?.discountAmount || 0;
    const shipping = shippingMethod === 'standard' && subtotal > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_RATES[shippingMethod];
    const tax = Math.max(0, (subtotal - discount) * TAX_RATE);
    const total = Math.max(0, subtotal - discount + shipping + tax);
    return { subtotal, discount, shipping, tax, total };
  })();

  const handleConfirmOrder = async () => {
    setIsSubmitting(true);
    try {
      const orderItems = cart.map((item) => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
        size: item.size,
        color: item.color,
      }));

      const order = await createOrder({
        orderItems,
        shippingAddress: {
          fullName: `${formData.firstName} ${formData.lastName}`,
          address: formData.address,
          city: formData.city,
          postalCode: formData.zipCode,
          phone: formData.phone,
          email: formData.email,
        },
        shippingMethod,
        pickupStore,
        paymentMethod,
        couponCode: coupon?.code,
        cardLast4: cardData?.cardNumber ? cardData.cardNumber.replace(/\s/g, '').slice(-4) : undefined,
        cardBrand: cardData?.cardNumber ? 'card' : undefined,
      });

      clearCart();
      toast.success('Commande confirmée !');
      navigate(`/tracking/${order._id}`, { replace: true, state: { order } });
    } catch (error) {
      console.error('❌ Erreur création commande:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la création de la commande');
    } finally {
      setIsSubmitting(false);
    }
  };

  const goBack = () => setStep((s) => Math.max(1, s - 1));

  if (isCartLoaded && cart.length === 0 && step === 1) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-6">🛒</div>
          <h2 className="text-2xl font-bold text-white mb-4">Panier vide</h2>
          <p className="text-gray-400 mb-8">Votre panier est vide. Ajoutez des produits depuis la boutique.</p>
          <button onClick={() => navigate('/shop')} className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold hover:scale-105 transition">
            Explorer la boutique
          </button>
        </div>
      </div>
    );
  }

  const indicatorStep = step; // 1..4 correspond directement à STEPS

  return (
    <div className="min-h-screen bg-black">
      <div className="pt-12 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            {STEPS.map((label, i) => {
              const s = i + 1;
              return (
                <div key={label} className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${s <= indicatorStep ? 'bg-blue-500 border-blue-500 text-white' : 'border-gray-600 text-gray-400'}`}>
                    {s < indicatorStep ? '✓' : s}
                  </div>
                  <span className="text-sm mt-2 text-gray-400">{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {step === 1 && (
        <div className="pb-20">
          <div className="max-w-2xl mx-auto px-6">
            <div className="bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 p-8">
              <h2 className="text-3xl font-bold text-white mb-2">Vos Coordonnées</h2>
              <p className="text-gray-400 mb-8">Remplissez vos informations pour la livraison</p>

              {savedAddresses.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-gray-400 mb-3">Adresses enregistrées</h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {savedAddresses.map((addr) => (
                      <button
                        type="button"
                        key={addr._id}
                        onClick={() => applyAddress(addr)}
                        className="text-left p-4 bg-gray-900/50 border border-gray-700 hover:border-blue-500 rounded-xl transition"
                      >
                        <p className="font-medium text-white text-sm">{addr.label} {addr.isDefault && <span className="text-blue-400 text-xs ml-1">(principale)</span>}</p>
                        <p className="text-gray-400 text-xs mt-1">{addr.street}, {addr.city}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-green-900/20 rounded-xl p-6 border border-green-800 mb-6">
                <h3 className="font-semibold text-green-400 mb-2">Votre panier ({cart.length} article{cart.length > 1 ? 's' : ''})</h3>
                <ul className="space-y-2">
                  {cart.map((item) => (
                    <li key={`${item.id}_${item.size || ''}_${item.color || ''}`} className="flex justify-between text-gray-300">
                      <span>{item.name} × {item.quantity}</span>
                      <span>{(item.price * item.quantity).toLocaleString()} DT</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-4 border-t border-green-800 mt-4">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>{cartTotal.toLocaleString()} DT</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleStep1Submit}>
                <CheckoutForm formData={formData} onChange={setFormData} errors={errors} />
                <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-700">
                  <button type="button" onClick={() => navigate('/cart')} className="px-8 py-4 border border-gray-600 text-gray-300 rounded-xl font-semibold hover:bg-gray-700 transition-all duration-200">
                    ← Retour au Panier
                  </button>
                  <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl">
                    Continuer vers Livraison →
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {step === 2 && <ShippingMethodPage subtotal={cartTotal} onNext={handleShippingSubmit} onBack={goBack} />}

      {step === 3 && cardData === undefined && (
        <PaymentPage onNext={handleCardSubmit} onBack={() => setCardData(null)} />
      )}

      {step === 3 && cardData !== undefined && (
        <PaymentMethodPage onNext={handlePaymentMethodSubmit} onBack={goBack} isSubmitting={isSubmitting} />
      )}

      {step === 4 && (
        <OrderReview
          cart={cart}
          formData={formData}
          shippingMethod={shippingMethod}
          paymentMethod={paymentMethod}
          totals={totals}
          onConfirm={handleConfirmOrder}
          onBack={() => setStep(3)}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
};

export default Checkout;
