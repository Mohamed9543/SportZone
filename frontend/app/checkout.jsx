import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../context/ShopContext';
import Footer from '../components/Footer';
import { errorMessage } from '../lib/api';
import { createOrder, fetchAddresses, fetchStores } from '../lib/services';

const STEPS = ['Adresse', 'Livraison', 'Paiement', 'Confirmation'];
const SHIPPING_RATES = { standard: 10, express: 25, pickup: 0 };
const TAX_RATE = 0.19;
const FREE_SHIPPING_THRESHOLD = 100;

const SHIPPING_METHODS = [
  { id: 'standard', title: 'Livraison standard', description: '24-48h à Tunis, 3-5 jours ailleurs', price: 10, icon: 'car-outline', colors: ['#3b82f6', '#0891b2'] },
  { id: 'express', title: 'Livraison express', description: 'Sous 24h, partout en Tunisie', price: 25, icon: 'flash-outline', colors: ['#f97316', '#dc2626'] },
  { id: 'pickup', title: 'Retrait en magasin (Click & Collect)', description: 'Gratuit, disponible sous 2h', price: 0, icon: 'storefront-outline', colors: ['#22c55e', '#0d9488'] },
];
const PAYMENT_METHODS = [
  { id: 'card', title: 'Carte Bancaire', description: 'Paiement sécurisé par carte Visa/Mastercard', icon: 'card-outline', colors: ['#3b82f6', '#9333ea'] },
  { id: 'cash', title: 'Paiement à la Livraison', description: 'Payez en espèces lorsque vous recevez votre colis', icon: 'car-outline', colors: ['#22c55e', '#0d9488'] },
];
const SHIPPING_LABELS = { standard: 'Livraison standard', express: 'Livraison express', pickup: 'Retrait en magasin' };
const PAYMENT_LABELS = { card: 'Carte bancaire', cash: 'Paiement à la livraison' };

const dt = (n) => `${Number(n || 0).toLocaleString('en-US')} DT`;

// --- Petits composants du formulaire (mêmes styles que le site : champs gray-700, bordure gray-600) ---
const Field = ({ label, error, style, multiline, ...props }) => (
  <View style={[{ marginBottom: 24 }, style]}>
    <Text style={styles.label}>{label} *</Text>
    <TextInput
      placeholderTextColor="#9ca3af"
      {...props}
      multiline={multiline}
      style={[styles.input, multiline && { height: 92, textAlignVertical: 'top' }, error && { borderColor: '#ef4444' }]}
    />
    {error ? <Text style={styles.error}>{error}</Text> : null}
  </View>
);

const BtnRow = ({ back, next, nextLabel, onBack, onNext, disabled, loading, green }) => (
  <View style={styles.btnRow}>
    <Pressable onPress={onBack} disabled={loading} style={[styles.backBtn, loading && { opacity: 0.5 }]}>
      <Text style={{ color: '#d1d5db', fontWeight: '600', fontSize: 16 }}>{back}</Text>
    </Pressable>
    <Pressable onPress={onNext} disabled={disabled || loading} style={{ opacity: disabled || loading ? 0.6 : 1 }}>
      {green ? (
        <LinearGradient colors={['#22c55e', '#059669']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.nextBtn, { flexDirection: 'row', gap: 8 }]}>
          <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
          <Text style={styles.nextText}>{nextLabel}</Text>
        </LinearGradient>
      ) : (
        <View style={[styles.nextBtn, { backgroundColor: disabled ? '#374151' : '#3b82f6' }]}>
          <Text style={[styles.nextText, disabled && { color: '#9ca3af' }]}>{nextLabel}</Text>
        </View>
      )}
    </Pressable>
  </View>
);

const Card = ({ title, subtitle, children }) => (
  <View style={styles.card}>
    <Text style={styles.h2}>{title}</Text>
    <Text style={{ color: '#9ca3af', marginBottom: 32 }}>{subtitle}</Text>
    {children}
  </View>
);

const Summary = ({ label, children, style }) => (
  <View style={[styles.summaryBox, style]}>
    {label ? <Text style={styles.summaryTitle}>{label}</Text> : null}
    {children}
  </View>
);

const Line = ({ left, right, color = '#d1d5db', bold, small, top }) => (
  <View style={[{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }, top && { paddingTop: 8, marginTop: 8, borderTopWidth: 1, borderTopColor: '#374151' }]}>
    <Text style={{ color, fontSize: small ? 14 : bold ? 20 : 16, fontWeight: bold ? '700' : '400', flexShrink: 1 }}>{left}</Text>
    <Text style={{ color, fontSize: small ? 14 : bold ? 20 : 16, fontWeight: bold ? '700' : '400' }}>{right}</Text>
  </View>
);

export default function Checkout() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { cart, clearCart, cartTotal, user } = useShop();
  const coupon = params.couponCode ? { code: params.couponCode, discountAmount: Number(params.couponDiscount) || 0 } : null;

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', phone: '', address: '', city: '', zipCode: '' });
  const [errors, setErrors] = useState({});
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [stores, setStores] = useState([]);
  const [storesLoading, setStoresLoading] = useState(false);
  const [pickupStore, setPickupStore] = useState('');
  const [shipError, setShipError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [cardStage, setCardStage] = useState(false); // formulaire carte affiché à l'étape 3
  const [card, setCard] = useState({ cardNumber: '', cardHolder: '', expiryDate: '', cvv: '' });
  const [cardErrors, setCardErrors] = useState({});
  const [cardData, setCardData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const set = (key) => (v) => setFormData((f) => ({ ...f, [key]: v }));

  useEffect(() => {
    if (!user) return;
    setFormData((p) => ({ ...p, firstName: user.firstName || '', lastName: user.lastName || '', email: user.email || '', phone: user.phone || '' }));
    fetchAddresses().then(setSavedAddresses).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (shippingMethod === 'pickup' && stores.length === 0) {
      setStoresLoading(true);
      fetchStores().then((d) => setStores(d || [])).catch(() => setStores([])).finally(() => setStoresLoading(false));
    }
  }, [shippingMethod, stores.length]);

  const applyAddress = (a) =>
    setFormData((p) => ({
      ...p,
      firstName: a.fullName?.split(' ')[0] || p.firstName,
      lastName: a.fullName?.split(' ').slice(1).join(' ') || p.lastName,
      phone: a.phone || p.phone,
      address: a.street || '',
      city: a.city || '',
      zipCode: a.zipCode || '',
    }));

  const totals = (() => {
    const subtotal = cartTotal;
    const discount = coupon?.discountAmount || 0;
    const shipping = shippingMethod === 'standard' && subtotal > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_RATES[shippingMethod];
    const tax = Math.max(0, (subtotal - discount) * TAX_RATE);
    const total = Math.max(0, subtotal - discount + shipping + tax);
    return { subtotal, discount, shipping, tax, total };
  })();

  const validateForm = () => {
    const e = {};
    if (!formData.firstName.trim()) e.firstName = 'Le prénom est requis';
    if (!formData.lastName.trim()) e.lastName = 'Le nom est requis';
    if (!formData.email.trim()) e.email = "L'email est requis";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) e.email = 'Email invalide';
    if (!formData.phone.trim()) e.phone = 'Le téléphone est requis';
    if (!formData.address.trim()) e.address = "L'adresse est requise";
    if (!formData.city.trim()) e.city = 'La ville est requise';
    if (!formData.zipCode.trim()) e.zipCode = 'Le code postal est requis';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateCard = () => {
    const e = {};
    if (card.cardNumber.replace(/\s/g, '').length !== 16) e.cardNumber = 'Numéro de carte invalide (16 chiffres requis)';
    if (!card.cardHolder.trim()) e.cardHolder = 'Le nom est requis';
    if (!card.expiryDate.trim() || !card.expiryDate.includes('/')) e.expiryDate = "Date d'expiration invalide (MM/AA)";
    if (card.cvv.length !== 3) e.cvv = 'CVV invalide (3 chiffres requis)';
    setCardErrors(e);
    return Object.keys(e).length === 0;
  };

  const confirmOrder = async () => {
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const digits = cardData?.cardNumber ? cardData.cardNumber.replace(/\s/g, '') : '';
      const order = await createOrder({
        orderItems: cart.map((i) => ({ productId: i.id, name: i.name, price: i.price, quantity: i.quantity, image: i.image, size: i.size, color: i.color })),
        shippingAddress: {
          fullName: `${formData.firstName} ${formData.lastName}`,
          address: formData.address,
          city: formData.city,
          postalCode: formData.zipCode,
          phone: formData.phone,
          email: formData.email,
        },
        shippingMethod,
        pickupStore: shippingMethod === 'pickup' ? pickupStore : undefined,
        paymentMethod,
        couponCode: coupon?.code,
        cardLast4: digits ? digits.slice(-4) : undefined,
        cardBrand: digits ? 'card' : undefined,
      });
      clearCart();
      router.replace(`/tracking/${order._id}`);
    } catch (e) {
      setSubmitError(errorMessage(e, 'Erreur lors de la création de la commande'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0 && step === 1 && !isSubmitting) {
    return (
      <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={{ fontSize: 60, marginBottom: 24 }}>🛒</Text>
        <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700', marginBottom: 16 }}>Panier vide</Text>
        <Text style={{ color: '#9ca3af', marginBottom: 32, textAlign: 'center' }}>Votre panier est vide. Ajoutez des produits depuis la boutique.</Text>
        <Pressable onPress={() => router.replace('/shop')}>
          <LinearGradient colors={['#3b82f6', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 32, paddingVertical: 16, borderRadius: 12 }}>
            <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>Explorer la boutique</Text>
          </LinearGradient>
        </Pressable>
      </View>
    );
  }

  const freeShip = cartTotal > FREE_SHIPPING_THRESHOLD;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#000' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <View style={{ paddingTop: 48, paddingHorizontal: 24 }}>
          {/* Indicateur d'étapes */}
          <View style={styles.steps}>
            {STEPS.map((label, i) => {
              const s = i + 1;
              const reached = s <= step;
              return (
                <View key={label} style={{ alignItems: 'center' }}>
                  <View style={[styles.stepDot, reached && { backgroundColor: '#3b82f6', borderColor: '#3b82f6' }]}>
                    <Text style={{ color: reached ? '#fff' : '#9ca3af', fontWeight: '600' }}>{s < step ? '✓' : s}</Text>
                  </View>
                  <Text style={{ color: '#9ca3af', fontSize: 14, marginTop: 8 }}>{label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.wrap}>
          {step === 1 && (
            <Card title="Vos Coordonnées" subtitle="Remplissez vos informations pour la livraison">
              {savedAddresses.length > 0 && (
                <View style={{ marginBottom: 24 }}>
                  <Text style={{ color: '#9ca3af', fontSize: 14, fontWeight: '600', marginBottom: 12 }}>Adresses enregistrées</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                    {savedAddresses.map((a) => (
                      <Pressable key={a._id} onPress={() => applyAddress(a)} style={styles.addr}>
                        <Text style={{ color: '#fff', fontWeight: '500', fontSize: 14 }}>
                          {a.label} {a.isDefault ? <Text style={{ color: '#60a5fa', fontSize: 12 }}>(principale)</Text> : null}
                        </Text>
                        <Text style={{ color: '#9ca3af', fontSize: 12, marginTop: 4 }}>{a.street}, {a.city}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              )}

              <View style={styles.cartBox}>
                <Text style={{ color: '#4ade80', fontWeight: '600', marginBottom: 8 }}>Votre panier ({cart.length} article{cart.length > 1 ? 's' : ''})</Text>
                <View style={{ gap: 8 }}>
                  {cart.map((item) => (
                    <Line key={`${item.id}_${item.size || ''}_${item.color || ''}`} left={`${item.name} × ${item.quantity}`} right={dt(item.price * item.quantity)} />
                  ))}
                </View>
                <View style={{ paddingTop: 16, marginTop: 16, borderTopWidth: 1, borderTopColor: '#166534' }}>
                  <Line left="Total" right={dt(cartTotal)} color="#fff" bold />
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 24, flexWrap: 'wrap' }}>
                <Field style={{ flex: 1, minWidth: 220 }} label="Prénom" value={formData.firstName} onChangeText={set('firstName')} placeholder="Votre prénom" error={errors.firstName} />
                <Field style={{ flex: 1, minWidth: 220 }} label="Nom" value={formData.lastName} onChangeText={set('lastName')} placeholder="Votre nom" error={errors.lastName} />
              </View>
              <View style={{ flexDirection: 'row', gap: 24, flexWrap: 'wrap' }}>
                <Field style={{ flex: 1, minWidth: 220 }} label="Email" value={formData.email} onChangeText={set('email')} placeholder="votre@email.com" keyboardType="email-address" autoCapitalize="none" error={errors.email} />
                <Field style={{ flex: 1, minWidth: 220 }} label="Téléphone" value={formData.phone} onChangeText={set('phone')} placeholder="+216 XX XXX XXX" keyboardType="phone-pad" error={errors.phone} />
              </View>
              <Field label="Adresse" value={formData.address} onChangeText={set('address')} placeholder="Votre adresse complète" multiline error={errors.address} />
              <View style={{ flexDirection: 'row', gap: 24, flexWrap: 'wrap' }}>
                <Field style={{ flex: 1, minWidth: 220 }} label="Ville" value={formData.city} onChangeText={set('city')} placeholder="Votre ville" error={errors.city} />
                <Field style={{ flex: 1, minWidth: 220 }} label="Code Postal" value={formData.zipCode} onChangeText={set('zipCode')} placeholder="XXXX" keyboardType="number-pad" error={errors.zipCode} />
              </View>

              <BtnRow back="← Retour au Panier" nextLabel="Continuer vers Livraison →" onBack={() => router.navigate('/cart')} onNext={() => validateForm() && setStep(2)} />
            </Card>
          )}

          {step === 2 && (
            <Card title="Mode de livraison" subtitle="Choisissez comment vous souhaitez recevoir votre commande">
              <View style={{ gap: 16, marginBottom: 32 }}>
                {SHIPPING_METHODS.map((m) => {
                  const active = shippingMethod === m.id;
                  return (
                    <Pressable key={m.id} onPress={() => { setShippingMethod(m.id); setShipError(''); }} style={[styles.method, active && { borderColor: '#3b82f6', backgroundColor: 'rgba(17,24,39,0.7)' }]}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                        <LinearGradient colors={m.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.methodIcon}>
                          <Ionicons name={m.icon} size={24} color="#fff" />
                        </LinearGradient>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>{m.title}</Text>
                          <Text style={{ color: '#9ca3af', fontSize: 14 }}>{m.description}</Text>
                        </View>
                        <Text style={{ color: '#fff', fontWeight: '700' }}>
                          {m.id === 'standard' && freeShip ? 'Gratuite' : m.price === 0 ? 'Gratuit' : `${m.price} DT`}
                        </Text>
                      </View>

                      {m.id === 'pickup' && active && (
                        <View style={{ marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#374151', gap: 8 }}>
                          {storesLoading ? (
                            <Text style={{ color: '#9ca3af', fontSize: 14 }}>Chargement des magasins...</Text>
                          ) : stores.length === 0 ? (
                            <Text style={{ color: '#facc15', fontSize: 14 }}>Aucun magasin disponible pour le retrait actuellement.</Text>
                          ) : stores.map((store) => {
                            const sel = pickupStore === store._id;
                            return (
                              <Pressable key={store._id} onPress={() => { setPickupStore(store._id); setShipError(''); }} style={[styles.store, sel && { borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.1)' }]}>
                                <View style={[styles.radioSm, sel && { borderColor: '#22c55e' }]}>{sel && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#22c55e' }} />}</View>
                                <View style={{ flex: 1 }}>
                                  <Text style={{ color: '#fff', fontWeight: '500', fontSize: 14 }}>{store.name}</Text>
                                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
                                    <Ionicons name="location-outline" size={12} color="#9ca3af" />
                                    <Text style={{ color: '#9ca3af', fontSize: 12 }}>{store.address?.street}, {store.address?.city}</Text>
                                  </View>
                                  {store.openingHours ? <Text style={{ color: '#6b7280', fontSize: 12, marginTop: 2 }}>{store.openingHours}</Text> : null}
                                </View>
                              </Pressable>
                            );
                          })}
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
              {shipError ? <Text style={[styles.error, { marginBottom: 16 }]}>{shipError}</Text> : null}
              <BtnRow
                back="← Retour"
                nextLabel="Continuer vers Paiement →"
                onBack={() => setStep(1)}
                onNext={() => {
                  if (shippingMethod === 'pickup' && !pickupStore) return setShipError('Veuillez choisir un magasin pour le retrait');
                  setStep(3);
                }}
              />
            </Card>
          )}

          {step === 3 && cardStage && (
            <Card title="Paiement Sécurisé" subtitle="Saisissez vos informations de carte bancaire">
              <Field
                label="Numéro de carte" value={card.cardNumber} placeholder="1234 5678 9012 3456" keyboardType="number-pad" maxLength={19}
                onChangeText={(v) => setCard((c) => ({ ...c, cardNumber: v.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim() }))} error={cardErrors.cardNumber}
              />
              <Field label="Titulaire de la carte" value={card.cardHolder} placeholder="JOHN DOE" autoCapitalize="characters" onChangeText={(v) => setCard((c) => ({ ...c, cardHolder: v }))} error={cardErrors.cardHolder} />
              <View style={{ flexDirection: 'row', gap: 24 }}>
                <Field style={{ flex: 1 }} label="Date d'expiration" value={card.expiryDate} placeholder="MM/AA" maxLength={5} keyboardType="number-pad"
                  onChangeText={(v) => setCard((c) => ({ ...c, expiryDate: v.replace(/[^\d/]/g, '').replace(/^(\d{2})(\d)/, '$1/$2') }))} error={cardErrors.expiryDate} />
                <Field style={{ flex: 1 }} label="CVV" value={card.cvv} placeholder="123" maxLength={3} keyboardType="number-pad" secureTextEntry
                  onChangeText={(v) => setCard((c) => ({ ...c, cvv: v.replace(/\D/g, '') }))} error={cardErrors.cvv} />
              </View>
              <View style={styles.secure}>
                <Ionicons name="lock-closed-outline" size={20} color="#60a5fa" />
                <View>
                  <Text style={{ color: '#93c5fd', fontWeight: '500', fontSize: 14 }}>Paiement 100% sécurisé</Text>
                  <Text style={{ color: '#9ca3af', fontSize: 12 }}>Vos données sont chiffrées et protégées</Text>
                </View>
              </View>
              <BtnRow
                back="← Retour"
                nextLabel="Payer Maintenant →"
                onBack={() => setCardStage(false)}
                onNext={() => { if (validateCard()) { setCardData(card); setPaymentMethod('card'); setCardStage(false); setStep(4); } }}
              />
            </Card>
          )}

          {step === 3 && !cardStage && (
            <Card title="Méthode de Paiement" subtitle="Choisissez comment vous souhaitez payer">
              <View style={{ gap: 16, marginBottom: 32 }}>
                {PAYMENT_METHODS.map((m) => {
                  const active = paymentMethod === m.id;
                  return (
                    <Pressable key={m.id} onPress={() => setPaymentMethod(m.id)} style={[styles.method, active && { borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.12)' }]}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                        <LinearGradient colors={m.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.methodIcon}>
                          <Ionicons name={m.icon} size={24} color="#fff" />
                        </LinearGradient>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>{m.title}</Text>
                          <Text style={{ color: '#9ca3af', fontSize: 14 }}>{m.description}</Text>
                        </View>
                        <View style={[styles.radio, active && { borderColor: '#3b82f6', backgroundColor: '#3b82f6' }]}>
                          {active && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' }} />}
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.secureBox}>
                <View style={styles.secureIcon}><Ionicons name="shield-outline" size={24} color="#60a5fa" /></View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#60a5fa', fontWeight: '600', marginBottom: 4 }}>Paiement Sécurisé</Text>
                  <Text style={{ color: '#9ca3af', fontSize: 14 }}>Vos informations de paiement sont cryptées et protégées</Text>
                </View>
              </View>

              <BtnRow
                back="← Retour aux Informations"
                nextLabel={isSubmitting ? 'Traitement...' : paymentMethod === 'card' ? 'Payer maintenant →' : 'Confirmer la commande →'}
                onBack={() => setStep(2)}
                disabled={!paymentMethod}
                loading={isSubmitting}
                onNext={() => { if (paymentMethod === 'card') setCardStage(true); else setStep(4); }}
              />
            </Card>
          )}

          {step === 4 && (
            <Card title="Confirmation de commande" subtitle="Vérifiez les détails avant de valider">
              <View style={{ gap: 24, marginBottom: 32 }}>
                <Summary label="Livraison">
                  <Text style={{ color: '#fff', fontWeight: '500' }}>{formData.firstName} {formData.lastName}</Text>
                  <Text style={{ color: '#9ca3af', fontSize: 14 }}>{formData.address}, {formData.city} {formData.zipCode}</Text>
                  <Text style={{ color: '#9ca3af', fontSize: 14 }}>{formData.phone} · {formData.email}</Text>
                  <Text style={{ color: '#60a5fa', fontSize: 14, marginTop: 8 }}>{SHIPPING_LABELS[shippingMethod]}</Text>
                </Summary>
                <Summary label="Paiement">
                  <Text style={{ color: '#fff', fontWeight: '500' }}>{PAYMENT_LABELS[paymentMethod]}</Text>
                </Summary>
                <Summary label={`Articles (${cart.length})`}>
                  <View style={{ gap: 8 }}>
                    {cart.map((item) => (
                      <Line key={`${item.id}_${item.size || ''}_${item.color || ''}`} small left={`${item.name}${item.size ? ` (${item.size})` : ''} × ${item.quantity}`} right={dt(item.price * item.quantity)} />
                    ))}
                  </View>
                </Summary>
                <Summary style={{ gap: 8 }}>
                  <Line left="Sous-total" right={dt(totals.subtotal)} />
                  {totals.discount > 0 && <Line left="Réduction" right={`-${dt(totals.discount)}`} color="#4ade80" />}
                  <Line left="Livraison" right={totals.shipping === 0 ? 'Gratuite' : `${totals.shipping} DT`} />
                  <Line left="TVA (19%)" right={`${totals.tax.toFixed(2)} DT`} />
                  <Line left="Total" right={`${totals.total.toFixed(2)} DT`} color="#fff" bold top />
                </Summary>
              </View>
              {submitError ? <Text style={[styles.error, { marginBottom: 16 }]}>{submitError}</Text> : null}
              <BtnRow back="← Retour" nextLabel={isSubmitting ? 'Validation...' : 'Confirmer la commande'} onBack={() => setStep(3)} onNext={confirmOrder} loading={isSubmitting} green />
            </Card>
          )}
        </View>
        <Footer />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', maxWidth: 672, alignSelf: 'center', paddingHorizontal: 24, paddingBottom: 80 },
  steps: { width: '100%', maxWidth: 672, alignSelf: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  stepDot: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: '#4b5563', alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: '#1f2937', borderRadius: 16, borderWidth: 1, borderColor: '#374151', padding: 32 },
  h2: { color: '#fff', fontSize: 30, fontWeight: '700', marginBottom: 8 },
  label: { color: '#d1d5db', fontSize: 14, fontWeight: '500', marginBottom: 8 },
  input: { backgroundColor: '#374151', borderWidth: 1, borderColor: '#4b5563', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 13, color: '#fff', fontSize: 16 },
  error: { color: '#f87171', fontSize: 14, marginTop: 4 },
  btnRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 8, paddingTop: 24, borderTopWidth: 1, borderTopColor: '#374151' },
  backBtn: { paddingHorizontal: 32, paddingVertical: 16, borderWidth: 1, borderColor: '#4b5563', borderRadius: 12 },
  nextBtn: { paddingHorizontal: 32, paddingVertical: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  nextText: { color: '#fff', fontWeight: '600', fontSize: 18 },
  addr: { padding: 16, backgroundColor: 'rgba(17,24,39,0.5)', borderWidth: 1, borderColor: '#374151', borderRadius: 12, minWidth: 220, flexGrow: 1 },
  cartBox: { backgroundColor: 'rgba(20,83,45,0.2)', borderRadius: 12, padding: 24, borderWidth: 1, borderColor: '#166534', marginBottom: 24 },
  method: { padding: 24, borderRadius: 12, borderWidth: 2, borderColor: '#374151', backgroundColor: 'rgba(17,24,39,0.5)' },
  methodIcon: { padding: 12, borderRadius: 10 },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#4b5563', alignItems: 'center', justifyContent: 'center' },
  radioSm: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: '#4b5563', alignItems: 'center', justifyContent: 'center', marginTop: 3 },
  store: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#374151' },
  secure: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, backgroundColor: 'rgba(30,58,138,0.2)', borderWidth: 1, borderColor: '#1e40af', borderRadius: 12, marginTop: 8, marginBottom: 8 },
  secureBox: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 24, backgroundColor: 'rgba(30,58,138,0.2)', borderWidth: 1, borderColor: '#1e40af', borderRadius: 12, marginBottom: 32 },
  secureIcon: { padding: 12, borderRadius: 10, backgroundColor: 'rgba(59,130,246,0.2)' },
  summaryBox: { backgroundColor: 'rgba(17,24,39,0.5)', borderRadius: 12, padding: 20, borderWidth: 1, borderColor: '#374151' },
  summaryTitle: { color: '#9ca3af', fontSize: 14, fontWeight: '600', marginBottom: 12 },
});
