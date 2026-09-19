import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { dataLabel } from '../../lib/labels';
import { useTranslation } from 'react-i18next';
import { cartKeyOf, useShop } from '../../context/ShopContext';
import Footer from '../../components/Footer';
import { GradientText, useLayout } from '../../components/Layout';
import { RecommendedProducts } from '../../components/Sections';
import { errorMessage, resolveImageUrl } from '../../lib/api';
import { checkStock, validateCoupon } from '../../lib/services';

const SHIPPING_COST = 10;
const FREE_SHIPPING_THRESHOLD = 100;
const TAX_RATE = 0.19;

const fmt = (n) => {
  const [int, dec] = (Number(n) || 0).toFixed(2).split('.');
  return `${int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')},${dec}`;
};

const Pill = ({ label, blue }) => (
  <View style={[styles.pill, blue ? styles.pillBlue : styles.pillGray]}>
    <Text style={{ color: blue ? '#60a5fa' : '#d1d5db', fontSize: 12 }}>{label}</Text>
  </View>
);

const SumRow = ({ label, children }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
    <Text style={{ color: '#d1d5db', fontSize: 16 }}>{label}</Text>
    {children}
  </View>
);

export default function Cart() {
  const { t } = useTranslation();
  const router = useRouter();
  const { isWide } = useLayout();
  const {
    cart, savedForLater, removeFromCart, updateQuantity, cartTotal, cartCount, clearCart,
    saveForLater, moveToCart, removeSavedForLater,
  } = useShop();
  const [stockIssues, setStockIssues] = useState([]);
  const [checkingStock, setCheckingStock] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [checkoutError, setCheckoutError] = useState('');

  const shipping = cartTotal > FREE_SHIPPING_THRESHOLD ? 0 : cartTotal > 0 ? SHIPPING_COST : 0;
  const discount = coupon?.discountAmount || 0;
  const tax = Math.max(0, (cartTotal - discount) * TAX_RATE);
  const grandTotal = Math.max(0, cartTotal - discount + shipping + tax);

  const applyCoupon = async () => {
    setCouponError('');
    if (!couponInput.trim()) return;
    try {
      const res = await validateCoupon(couponInput.trim(), cartTotal);
      setCoupon({ code: res.coupon.code, discountAmount: res.discountAmount });
    } catch (e) {
      setCoupon(null);
      setCouponError(errorMessage(e, t('cart.couponInvalid')));
    }
  };

  const proceed = async () => {
    if (cartCount === 0) return setCheckoutError(t('cart.emptyError'));
    setCheckingStock(true);
    setCheckoutError('');
    try {
      const items = cart.map((i) => ({ productId: i.id, size: i.size, color: i.color, quantity: i.quantity }));
      const { allAvailable, items: results } = await checkStock(items);
      if (!allAvailable) {
        setStockIssues(
          results.filter((r) => !r.available).map((r) => {
            const ci = cart.find((c) => c.id === r.productId && (c.size || null) === (r.size || null));
            return { name: ci?.name || t('cart.article'), availableStock: r.availableStock };
          })
        );
        return setCheckoutError(t('cart.stockError'));
      }
      setStockIssues([]);
      router.push({ pathname: '/checkout', params: coupon ? { couponCode: coupon.code, couponDiscount: String(coupon.discountAmount) } : {} });
    } catch (e) {
      setCheckoutError(errorMessage(e, t('cart.stockCheckError')));
    } finally {
      setCheckingStock(false);
    }
  };

  if (cartCount === 0 && savedForLater.length === 0) {
    return (
      <LinearGradient colors={['#111827', '#000']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Ionicons name="bag-outline" size={112} color="#374151" style={{ marginBottom: 24 }} />
        <Text style={{ color: '#d1d5db', fontSize: 36, fontWeight: '700', marginBottom: 14 }}>{t('cart.emptyTitle')}</Text>
        <Text style={{ color: '#9ca3af', fontSize: 18, textAlign: 'center', maxWidth: 420, marginBottom: 32 }}>
          {t('cart.emptyText')}
        </Text>
        <Pressable onPress={() => router.navigate('/shop')}>
          <LinearGradient colors={['#2563eb', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 32, paddingVertical: 16, borderRadius: 12 }}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>{t('cart.explore')}</Text>
          </LinearGradient>
        </Pressable>
      </LinearGradient>
    );
  }

  const sticky = Platform.OS === 'web' ? { position: 'sticky', top: 32 } : null;

  return (
    <LinearGradient colors={['#111827', '#000']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
      <ScrollView>
        <View style={{ width: '100%', maxWidth: 1152, alignSelf: 'center', paddingHorizontal: isWide ? 32 : 16, paddingVertical: 64 }}>
          {/* En-tête */}
          <View style={{ alignItems: 'center', marginBottom: 48 }}>
            <GradientText align="center" style={styles.title}>{t('cart.title')}</GradientText>
            <View style={styles.stats}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="bag-handle-outline" size={20} color="#9ca3af" />
                <Text style={{ color: '#9ca3af' }}>{t('cart.itemCount', { count: cartCount })}</Text>
              </View>
              {cartCount > 0 && (
                <>
                  {isWide && <View style={styles.sep} />}
                  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
                    <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>{fmt(cartTotal)}</Text>
                    <Text style={{ color: '#9ca3af', fontSize: 14 }}>{t('common.currency')}</Text>
                  </View>
                  {isWide && <View style={styles.sep} />}
                  <Pressable onPress={clearCart} style={styles.clear}>
                    <Ionicons name="trash-outline" size={14} color="#f87171" />
                    <Text style={{ color: '#f87171', fontSize: 14 }}>{t('cart.clear')}</Text>
                  </Pressable>
                </>
              )}
            </View>
          </View>

          {stockIssues.length > 0 && (
            <View style={styles.issues}>
              <Text style={{ color: '#f87171', fontWeight: '500', marginBottom: 8 }}>{t('cart.stockInsufficient')}</Text>
              {stockIssues.map((it, i) => (
                <Text key={i} style={{ color: '#fca5a5', fontSize: 14 }}>• {it.name} — {t('cart.availableCount', { count: it.availableStock })}</Text>
              ))}
            </View>
          )}

          <View style={isWide ? { flexDirection: 'row', gap: 32, alignItems: 'flex-start' } : { gap: 32 }}>
            {/* Colonne articles */}
            <View style={[isWide ? { flex: 2 } : null, { gap: 24 }]}>
              {cart.map((item) => {
                const key = cartKeyOf(item);
                return (
                  <View key={key} style={[styles.item, !isWide && styles.itemMobile]}>
                    <View style={[styles.thumb, !isWide && styles.thumbMobile]}>
                      {item.image ? (
                        <Image source={{ uri: resolveImageUrl(item.image) }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                      ) : (
                        <Text style={{ color: '#4b5563', fontSize: 24, fontWeight: '700' }}>{item.name?.charAt(0) || 'P'}</Text>
                      )}
                    </View>

                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                        {item.category ? <Pill label={dataLabel(t, item.category)} blue /> : null}
                        {item.size ? <Pill label={`${t('product.size')} ${item.size}`} /> : null}
                        {item.color ? <Pill label={dataLabel(t, item.color)} /> : null}
                      </View>

                      <View style={styles.between}>
                        <Text style={{ color: '#c084fc', fontSize: 24, fontWeight: '700' }}>{fmt(item.price)} TND</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                          <Pressable disabled={item.quantity <= 1} onPress={() => updateQuantity(key, item.quantity - 1)} style={[styles.qBtn, styles.qGray, item.quantity <= 1 && { opacity: 0.5 }]}>
                            <Ionicons name="remove" size={16} color="#fff" />
                          </Pressable>
                          <Text style={styles.qty}>{item.quantity}</Text>
                          <Pressable onPress={() => updateQuantity(key, item.quantity + 1)}>
                            <LinearGradient colors={['#2563eb', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.qBtn}>
                              <Ionicons name="add" size={16} color="#fff" />
                            </LinearGradient>
                          </Pressable>
                        </View>
                      </View>

                      <View style={styles.foot}>
                        <Text style={{ color: '#9ca3af', fontSize: 14 }}>
                          {t('cart.subtotalColon')} <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>{fmt(item.price * item.quantity)}</Text>
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
                          <Pressable onPress={() => saveForLater(key)} style={styles.act}>
                            <Ionicons name="bookmark-outline" size={18} color="#60a5fa" />
                            <Text style={{ color: '#60a5fa', fontSize: 14 }}>{t('cart.later')}</Text>
                          </Pressable>
                          <Pressable onPress={() => removeFromCart(key)} style={styles.act}>
                            <Ionicons name="trash-outline" size={18} color="#ef4444" />
                            <Text style={{ color: '#ef4444', fontSize: 14 }}>{t('cart.remove')}</Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  </View>
                );
              })}

              {savedForLater.length > 0 && (
                <View style={{ paddingTop: 32 }}>
                  <Text style={{ color: '#d1d5db', fontSize: 20, fontWeight: '700', marginBottom: 16 }}>{t('cart.savedLater', { count: savedForLater.length })}</Text>
                  <View style={{ gap: 16 }}>
                    {savedForLater.map((item) => {
                      const key = cartKeyOf(item);
                      return (
                        <View key={key} style={styles.saved}>
                          <View style={[styles.thumb, { width: 64, height: 64, borderRadius: 10 }]}>
                            {item.image ? <Image source={{ uri: resolveImageUrl(item.image) }} style={{ width: '100%', height: '100%' }} contentFit="cover" /> : null}
                          </View>
                          <View style={{ flex: 1, minWidth: 0 }}>
                            <Text style={{ color: '#fff', fontWeight: '500' }} numberOfLines={1}>{item.name}</Text>
                            <Text style={{ color: '#c084fc', fontSize: 14 }}>{fmt(item.price)} TND</Text>
                          </View>
                          <Pressable onPress={() => moveToCart(key)} style={styles.back}>
                            <Text style={{ color: '#60a5fa', fontSize: 14 }}>{t('cart.moveBack')}</Text>
                          </Pressable>
                          <Pressable onPress={() => removeSavedForLater(key)} hitSlop={8}>
                            <Ionicons name="close" size={18} color="#6b7280" />
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                </View>
              )}

              <View style={{ paddingTop: 8 }}>
                <RecommendedProducts title={t('cart.mayLike')} exclude={cart.map((c) => c.id)} noBorder compact columns={2} />
              </View>
            </View>

            {/* Récapitulatif */}
            {cartCount > 0 && (
              <View style={[isWide ? { flex: 1 } : null]}>
                <View style={[styles.summary, sticky]}>
                  <GradientText colors={['#60a5fa', '#a855f7']} style={{ fontSize: 24, fontWeight: '700', marginBottom: 24 }}>{t('cart.summary')}</GradientText>

                  <View style={{ marginBottom: 24 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <Ionicons name="pricetag-outline" size={14} color="#9ca3af" />
                      <Text style={{ color: '#9ca3af', fontSize: 14 }}>{t('cart.promoCode')}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <TextInput
                        value={couponInput}
                        onChangeText={setCouponInput}
                        placeholder={t('cart.promoPh')}
                        placeholderTextColor="#6b7280"
                        autoCapitalize="characters"
                        style={styles.coupon}
                      />
                      <Pressable onPress={applyCoupon} style={styles.apply}>
                        <Text style={{ color: '#fff', fontSize: 14 }}>{t('cart.apply')}</Text>
                      </Pressable>
                    </View>
                    {couponError ? <Text style={{ color: '#f87171', fontSize: 12, marginTop: 8 }}>{couponError}</Text> : null}
                    {coupon ? <Text style={{ color: '#4ade80', fontSize: 12, marginTop: 8 }}>{t('cart.couponApplied', { code: coupon.code, amount: fmt(coupon.discountAmount) })}</Text> : null}
                  </View>

                  <View style={{ gap: 16 }}>
                    <SumRow label={t('cart.subtotal')}><Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>{fmt(cartTotal)}</Text></SumRow>
                    {discount > 0 && <SumRow label={t('cart.discount')}><Text style={{ color: '#4ade80', fontWeight: '700' }}>-{fmt(discount)}</Text></SumRow>}
                    <SumRow label={t('cart.shipping')}><Text style={{ color: '#4ade80', fontWeight: '700' }}>{shipping === 0 ? t('cart.free') : `${SHIPPING_COST} TND`}</Text></SumRow>
                    <SumRow label={t('cart.vat')}><Text style={{ color: '#9ca3af' }}>{fmt(tax)}</Text></SumRow>
                    <View style={{ paddingTop: 16, borderTopWidth: 1, borderTopColor: '#374151', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{t('cart.total')}</Text>
                      <View style={{ alignItems: 'flex-end' }}>
                        <GradientText colors={['#60a5fa', '#a855f7']} style={{ fontSize: 30, fontWeight: '900' }}>{fmt(grandTotal)}</GradientText>
                        <Text style={{ color: '#9ca3af', fontSize: 14, marginTop: 4 }}>{t('cart.ttc')}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={{ gap: 16, marginTop: 32 }}>
                    {checkoutError ? <Text style={{ color: '#f87171', fontSize: 14 }}>{checkoutError}</Text> : null}
                    <Pressable onPress={proceed} disabled={checkingStock} style={{ opacity: checkingStock ? 0.6 : 1 }}>
                      <LinearGradient colors={['#f97316', '#db2777']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.cta}>
                        <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>{checkingStock ? t('cart.checking') : t('cart.checkout')}</Text>
                      </LinearGradient>
                    </Pressable>
                    <Pressable onPress={() => router.navigate('/shop')} style={styles.continue}>
                      <Text style={{ color: '#d1d5db' }}>{t('cart.continue')}</Text>
                    </Pressable>
                  </View>

                  <View style={styles.perks}>
                    {[['#22c55e', t('cart.perk1')], ['#3b82f6', t('cart.perk2')], ['#a855f7', t('cart.perk3')]].map(([c, txt]) => (
                      <View key={txt} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c }} />
                        <Text style={{ color: '#9ca3af', fontSize: 14 }}>{txt}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            )}
          </View>
        </View>
        <Footer />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 48, fontWeight: '900', marginBottom: 16 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 24 },
  sep: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#374151' },
  clear: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: 'rgba(239,68,68,0.2)', borderRadius: 8 },
  issues: { marginBottom: 32, padding: 16, backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)', borderRadius: 12 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 40, padding: 48, minHeight: 360, backgroundColor: 'rgba(17,24,39,0.85)', borderWidth: 1, borderColor: 'rgba(55,65,81,0.5)', borderRadius: 16 },
  thumb: { width: 210, height: 210, borderRadius: 18, overflow: 'hidden', backgroundColor: '#0b0f19', borderWidth: 1, borderColor: '#374151', alignItems: 'center', justifyContent: 'center' },
  // Mobile : carte compacte (marges réduites, photo centrée) au lieu des grandes marges du bureau
  itemMobile: { flexDirection: 'column', alignItems: 'stretch', padding: 16, gap: 16, minHeight: 0 },
  thumbMobile: { width: 160, height: 160, alignSelf: 'center' },
  name: { color: '#fff', fontSize: 26, fontWeight: '700' },
  pill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14, borderWidth: 1 },
  pillBlue: { backgroundColor: 'rgba(59,130,246,0.2)', borderColor: 'rgba(59,130,246,0.3)' },
  pillGray: { backgroundColor: 'rgba(55,65,81,0.5)', borderColor: '#4b5563' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginTop: 40 },
  qBtn: { width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  qGray: { backgroundColor: '#1f2937', borderWidth: 1, borderColor: '#374151' },
  qty: { width: 48, textAlign: 'center', color: '#fff', fontWeight: '700', fontSize: 18 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginTop: 40, paddingTop: 32, borderTopWidth: 1, borderTopColor: 'rgba(55,65,81,0.5)' },
  act: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  saved: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, backgroundColor: 'rgba(17,24,39,0.5)', borderWidth: 1, borderColor: '#1f2937', borderRadius: 12 },
  back: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: 'rgba(37,99,235,0.2)', borderRadius: 8 },
  summary: { backgroundColor: 'rgba(17,24,39,0.85)', borderWidth: 1, borderColor: 'rgba(107,33,168,0.3)', borderRadius: 16, padding: 32 },
  coupon: { flex: 1, paddingHorizontal: 12, paddingVertical: 9, backgroundColor: '#1f2937', borderWidth: 1, borderColor: '#374151', borderRadius: 8, color: '#fff', fontSize: 14 },
  apply: { paddingHorizontal: 16, paddingVertical: 9, backgroundColor: 'rgba(37,99,235,0.3)', borderRadius: 8, justifyContent: 'center' },
  cta: { paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  continue: { paddingVertical: 12, backgroundColor: 'rgba(31,41,55,0.5)', borderRadius: 12, borderWidth: 1, borderColor: '#374151', alignItems: 'center' },
  perks: { marginTop: 24, paddingTop: 24, borderTopWidth: 1, borderTopColor: 'rgba(55,65,81,0.5)', gap: 12 },
});
