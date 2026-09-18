import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useShop } from '../context/ShopContext';
import { Button, Card, Empty, ErrorBox, Input, Row } from '../components/ui';
import { errorMessage } from '../lib/api';
import { createOrder, fetchAddresses } from '../lib/services';
import { colors, formatPrice } from '../lib/theme';

const STEPS = ['Adresse', 'Livraison', 'Paiement', 'Confirmation'];
const SHIPPING = [
  { key: 'standard', label: 'Standard (3-5 jours)', price: 10 },
  { key: 'express', label: 'Express (24-48h)', price: 25 },
  { key: 'pickup', label: 'Retrait en magasin', price: 0 },
];
const PAYMENTS = [
  { key: 'cash', label: 'Paiement à la livraison' },
  { key: 'card', label: 'Carte bancaire' },
  { key: 'bank_transfer', label: 'Virement bancaire' },
];
const TAX_RATE = 0.19;
const FREE_SHIPPING_THRESHOLD = 100;

const Option = ({ label, right, active, onPress }) => (
  <Pressable onPress={onPress} style={[styles.option, active && styles.optionActive]}>
    <View style={[styles.radio, active && { borderColor: colors.primary }]}>{active && <View style={styles.radioDot} />}</View>
    <Text style={{ color: colors.text, flex: 1 }}>{label}</Text>
    {right ? <Text style={{ color: colors.muted }}>{right}</Text> : null}
  </Pressable>
);

export default function Checkout() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { cart, cartTotal, clearCart, user } = useShop();
  const couponCode = params.couponCode || undefined;
  const discount = Number(params.couponDiscount) || 0;

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', address: '', city: '', zipCode: '' });
  const [errors, setErrors] = useState({});
  const [addresses, setAddresses] = useState([]);
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '' });
  const [cardError, setCardError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    if (!user) return;
    setForm((f) => ({ ...f, firstName: user.firstName || '', lastName: user.lastName || '', email: user.email || '', phone: user.phone || '' }));
    fetchAddresses().then(setAddresses).catch(() => {});
  }, [user]);

  const applyAddress = (a) =>
    setForm((f) => ({
      ...f,
      firstName: a.fullName?.split(' ')[0] || f.firstName,
      lastName: a.fullName?.split(' ').slice(1).join(' ') || f.lastName,
      phone: a.phone || f.phone,
      address: a.street || '',
      city: a.city || '',
      zipCode: a.zipCode || '',
    }));

  const shippingPrice = (() => {
    const rate = SHIPPING.find((s) => s.key === shippingMethod).price;
    return shippingMethod === 'standard' && cartTotal > FREE_SHIPPING_THRESHOLD ? 0 : rate;
  })();
  const tax = Math.max(0, (cartTotal - discount) * TAX_RATE);
  const total = Math.max(0, cartTotal - discount + shippingPrice + tax);

  const validateAddress = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'Requis';
    if (!form.lastName.trim()) e.lastName = 'Requis';
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Email invalide';
    if (!form.phone.trim()) e.phone = 'Requis';
    if (!form.address.trim()) e.address = 'Requis';
    if (!form.city.trim()) e.city = 'Requis';
    if (!form.zipCode.trim()) e.zipCode = 'Requis';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validatePayment = () => {
    if (paymentMethod !== 'card') return true;
    const digits = card.number.replace(/\s/g, '');
    if (!/^\d{16}$/.test(digits)) return setCardError('Numéro de carte invalide (16 chiffres)'), false;
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry)) return setCardError("Date d'expiration invalide (MM/AA)"), false;
    if (!/^\d{3,4}$/.test(card.cvc)) return setCardError('CVC invalide'), false;
    setCardError('');
    return true;
  };

  const next = () => {
    if (step === 1 && !validateAddress()) return;
    if (step === 3 && !validatePayment()) return;
    setStep((s) => s + 1);
  };

  const confirm = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const digits = card.number.replace(/\s/g, '');
      const order = await createOrder({
        orderItems: cart.map((i) => ({
          productId: i.id, name: i.name, price: i.price, quantity: i.quantity, image: i.image, size: i.size, color: i.color,
        })),
        shippingAddress: {
          fullName: `${form.firstName} ${form.lastName}`,
          address: form.address,
          city: form.city,
          postalCode: form.zipCode,
          phone: form.phone,
          email: form.email,
        },
        shippingMethod,
        paymentMethod,
        couponCode,
        cardLast4: paymentMethod === 'card' ? digits.slice(-4) : undefined,
        cardBrand: paymentMethod === 'card' ? 'card' : undefined,
      });
      clearCart();
      router.replace(`/tracking/${order._id}`);
    } catch (e) {
      setSubmitError(errorMessage(e, 'Erreur lors de la création de la commande'));
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0 && !submitting) {
    return <Empty title="Panier vide" subtitle="Ajoutez des produits avant de commander." action={<Button title="Boutique" onPress={() => router.replace('/shop')} style={{ alignSelf: 'stretch' }} />} />;
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View style={styles.steps}>
          {STEPS.map((label, i) => (
            <View key={label} style={{ alignItems: 'center', flex: 1 }}>
              <View style={[styles.stepDot, i + 1 <= step && { backgroundColor: colors.primary }]}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>{i + 1}</Text>
              </View>
              <Text style={{ color: i + 1 <= step ? colors.text : colors.muted, fontSize: 11, marginTop: 4 }}>{label}</Text>
            </View>
          ))}
        </View>

        {step === 1 && (
          <>
            {addresses.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                {addresses.map((a) => (
                  <Pressable key={a._id} style={styles.addr} onPress={() => applyAddress(a)}>
                    <Text style={{ color: colors.text, fontWeight: '600' }}>{a.label || a.fullName}</Text>
                    <Text style={{ color: colors.muted, fontSize: 12 }} numberOfLines={1}>{a.street}, {a.city}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
            <Input label="Prénom" value={form.firstName} onChangeText={set('firstName')} error={errors.firstName} autoCapitalize="words" />
            <Input label="Nom" value={form.lastName} onChangeText={set('lastName')} error={errors.lastName} autoCapitalize="words" />
            <Input label="Email" value={form.email} onChangeText={set('email')} error={errors.email} keyboardType="email-address" />
            <Input label="Téléphone" value={form.phone} onChangeText={set('phone')} error={errors.phone} keyboardType="phone-pad" />
            <Input label="Adresse" value={form.address} onChangeText={set('address')} error={errors.address} autoCapitalize="sentences" />
            <Input label="Ville" value={form.city} onChangeText={set('city')} error={errors.city} autoCapitalize="words" />
            <Input label="Code postal" value={form.zipCode} onChangeText={set('zipCode')} error={errors.zipCode} keyboardType="number-pad" />
          </>
        )}

        {step === 2 && SHIPPING.map((s) => (
          <Option key={s.key} label={s.label} right={s.price === 0 || (s.key === 'standard' && cartTotal > FREE_SHIPPING_THRESHOLD) ? 'Gratuit' : formatPrice(s.price)} active={shippingMethod === s.key} onPress={() => setShippingMethod(s.key)} />
        ))}

        {step === 3 && (
          <>
            {PAYMENTS.map((p) => <Option key={p.key} label={p.label} active={paymentMethod === p.key} onPress={() => setPaymentMethod(p.key)} />)}
            {paymentMethod === 'card' && (
              <Card style={{ marginTop: 12 }}>
                <ErrorBox message={cardError} />
                <Input label="Numéro de carte" value={card.number} onChangeText={(v) => setCard((c) => ({ ...c, number: v.replace(/[^\d]/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19) }))} keyboardType="number-pad" placeholder="1234 5678 9012 3456" />
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <Input label="Expiration" value={card.expiry} onChangeText={(v) => setCard((c) => ({ ...c, expiry: v.replace(/[^\d/]/g, '').slice(0, 5) }))} placeholder="MM/AA" style={{ flex: 1 }} />
                  <Input label="CVC" value={card.cvc} onChangeText={(v) => setCard((c) => ({ ...c, cvc: v.replace(/\D/g, '').slice(0, 4) }))} keyboardType="number-pad" secureTextEntry style={{ flex: 1 }} />
                </View>
                <Text style={{ color: colors.muted, fontSize: 12 }}>Seuls les 4 derniers chiffres sont transmis.</Text>
              </Card>
            )}
          </>
        )}

        {step === 4 && (
          <>
            <Card style={{ marginBottom: 14 }}>
              <Text style={styles.h}>Livraison à</Text>
              <Text style={{ color: colors.muted }}>{form.firstName} {form.lastName}</Text>
              <Text style={{ color: colors.muted }}>{form.address}, {form.zipCode} {form.city}</Text>
              <Text style={{ color: colors.muted }}>{form.phone}</Text>
            </Card>
            <Card style={{ marginBottom: 14 }}>
              <Text style={styles.h}>Articles ({cart.length})</Text>
              {cart.map((i) => (
                <Row key={`${i.id}${i.size}${i.color}`} label={`${i.quantity} × ${i.name}`} value={formatPrice(i.price * i.quantity)} />
              ))}
            </Card>
            <Card>
              <Row label="Sous-total" value={formatPrice(cartTotal)} />
              {discount > 0 && <Row label={`Code ${couponCode}`} value={`-${formatPrice(discount)}`} color={colors.success} />}
              <Row label="Livraison" value={shippingPrice === 0 ? 'Gratuit' : formatPrice(shippingPrice)} />
              <Row label="TVA (19%)" value={formatPrice(tax)} />
              <Row label="Total" value={formatPrice(total)} bold />
            </Card>
            <View style={{ height: 14 }} />
            <ErrorBox message={submitError} />
          </>
        )}

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
          {step > 1 && <Button title="Retour" variant="outline" onPress={() => setStep((s) => s - 1)} style={{ flex: 1 }} />}
          {step < 4 ? (
            <Button title="Continuer" onPress={next} style={{ flex: 2 }} />
          ) : (
            <Button title={`Confirmer · ${formatPrice(total)}`} onPress={confirm} loading={submitting} style={{ flex: 2 }} />
          )}
        </View>
        {!user && step === 4 && <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 12, fontSize: 12 }}>Commande en tant qu'invité.</Text>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  steps: { flexDirection: 'row', marginBottom: 22 },
  stepDot: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.card2, alignItems: 'center', justifyContent: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 10 },
  optionActive: { borderColor: colors.primary },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.muted, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  addr: { backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 12, marginRight: 10, width: 200 },
  h: { color: colors.text, fontWeight: '700', marginBottom: 6 },
});
