import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import Footer from '../../components/Footer';
import { useLayout } from '../../components/Layout';
import { errorMessage } from '../../lib/api';
import { cancelOrder, fetchOrderById, requestReturn } from '../../lib/services';
import i18n from '../../lib/i18n';
import { dateLocale } from '../../lib/format';

const STATUS_ORDER = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
const CANCELLABLE = ['pending', 'confirmed', 'processing'];
const STEPS = STATUS_ORDER.map((id) => ({ id }));

const dt = (n) => `${Number(n || 0).toLocaleString('en-US')} DT`;
const fdate = (d) => new Date(d).toLocaleDateString(dateLocale());
const fdatetime = (d) => new Date(d).toLocaleString(dateLocale());

// Confirmation portable : window.confirm sur le web, Alert sur mobile.
const confirmDialog = (message) =>
  new Promise((resolve) => {
    if (Platform.OS === 'web') return resolve(window.confirm(message));
    Alert.alert(i18n.t('track.confirmTitle'), message, [
      { text: i18n.t('track.no'), style: 'cancel', onPress: () => resolve(false) },
      { text: i18n.t('track.yes'), onPress: () => resolve(true) },
    ]);
  });

const Info = ({ label, children }) => (
  <View style={{ marginBottom: 16 }}>
    <Text style={{ color: '#9ca3af', fontSize: 14 }}>{label}</Text>
    {children}
  </View>
);
const W = ({ children, style }) => <Text style={[{ color: '#fff', fontWeight: '500' }, style]}>{children}</Text>;

const Tracker = ({ progress, currentStatus }) => {
  const { t } = useTranslation();
  const { isMedium } = useLayout();
  const currentIndex = STEPS.findIndex((s) => s.id === currentStatus);
  return (
    <View style={{ gap: 32 }}>
      <View>
        <Text style={{ color: '#fff', fontSize: 20, fontWeight: '600', marginBottom: 16 }}>{t('track.progressTitle')}</Text>
        <View style={{ backgroundColor: '#374151', height: 12, borderRadius: 6 }}>
          <View style={{ backgroundColor: '#3b82f6', height: 12, borderRadius: 6, width: `${progress}%` }} />
        </View>
        <Text style={{ color: '#9ca3af', fontSize: 14, textAlign: 'right', marginTop: 8 }}>{t('track.completed', { progress })}</Text>
      </View>

      <View>
        {STEPS.map((step, i) => {
          const done = i <= currentIndex;
          const last = i === STEPS.length - 1;
          return (
            <View key={step.id} style={{ flexDirection: 'row', gap: 16 }}>
              <View style={{ alignItems: 'center' }}>
                <View style={[styles.dot, done && { backgroundColor: '#3b82f6', borderColor: '#3b82f6' }]}>
                  <Text style={{ color: done ? '#fff' : '#9ca3af', fontWeight: '600' }}>{done ? '✓' : i + 1}</Text>
                </View>
                {!last && <View style={{ width: 2, flex: 1, backgroundColor: done ? '#3b82f6' : '#4b5563', minHeight: 40 }} />}
              </View>
              <View style={{ flex: 1, paddingBottom: last ? 0 : 24 }}>
                <Text style={{ fontSize: 18, fontWeight: '600', color: done ? '#60a5fa' : '#9ca3af' }}>{t(`track.st.${step.id}`)}</Text>
                <Text style={{ color: '#9ca3af', marginTop: 4 }}>{t(`track.sd.${step.id}`)}</Text>
                {i === currentIndex && <Text style={{ color: '#93c5fd', fontSize: 14, marginTop: 8 }}>{t('track.current')}</Text>}
              </View>
            </View>
          );
        })}
      </View>

      <View style={{ flexDirection: isMedium ? 'row' : 'column', gap: 16 }}>
        {[['🚚', t('track.m1t'), t('track.m1s')], ['📞', t('track.m2t'), t('track.m2s')], ['📍', t('track.m3t'), t('track.m3s')]].map(([e, title, s]) => (
          <View key={title} style={[styles.mini, isMedium && { flex: 1 }]}>
            <Text style={{ fontSize: 24, marginBottom: 8 }}>{e}</Text>
            <Text style={{ color: '#fff', fontWeight: '500' }}>{title}</Text>
            <Text style={{ color: '#9ca3af', fontSize: 14 }}>{s}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default function Tracking() {
  const { t } = useTranslation();
  const { orderId } = useLocalSearchParams();
  const router = useRouter();
  const { isWide, isMedium } = useLayout();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [notice, setNotice] = useState({ text: '', ok: true });
  const [showReturn, setShowReturn] = useState(false);
  const [returnReason, setReturnReason] = useState('');
  const [returnItems, setReturnItems] = useState({});
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const flash = (text, ok = true) => { setNotice({ text, ok }); setTimeout(() => setNotice({ text: '', ok: true }), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setOrder(await fetchOrderById(orderId));
    } catch {
      setError(t('track.loadError'));
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => { if (orderId) load(); }, [orderId, load]);

  const handleCancel = async () => {
    if (!(await confirmDialog(t('track.confirmCancel')))) return;
    setCancelling(true);
    try {
      setOrder(await cancelOrder(orderId, 'Annulée par le client'));
      flash(t('track.cancelled'));
    } catch (e) {
      flash(errorMessage(e, t('track.cancelError')), false);
    } finally {
      setCancelling(false);
    }
  };

  const handleReturn = async () => {
    const selected = (order.items || []).filter((_, i) => returnItems[i]);
    if (selected.length === 0) return flash(t('track.selectItem'), false);
    if (!returnReason.trim()) return flash(t('track.giveReason'), false);
    setSubmittingReturn(true);
    try {
      setOrder(await requestReturn(orderId, { reason: returnReason, items: selected.map((i) => ({ product: i.product, quantity: i.quantity })) }));
      setShowReturn(false);
      flash(t('track.returnSent'));
    } catch (e) {
      flash(errorMessage(e, t('track.returnError')), false);
    } finally {
      setSubmittingReturn(false);
    }
  };

  if (loading) {
    return <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}><View style={styles.spinner} /></View>;
  }

  if (error || !order) {
    return (
      <View style={{ flex: 1, backgroundColor: '#000', padding: 24, justifyContent: 'center' }}>
        <View style={[styles.card, { maxWidth: 672, width: '100%', alignSelf: 'center', alignItems: 'center' }]}>
          <Text style={{ fontSize: 60, marginBottom: 24 }}>📦</Text>
          <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700', marginBottom: 16 }}>{t('track.notFound')}</Text>
          <Text style={{ color: '#9ca3af', marginBottom: 32, textAlign: 'center' }}>{error || t('track.notFoundText')}</Text>
          <Pressable onPress={() => router.navigate('/shop')}>
            <LinearGradient colors={['#3b82f6', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 32, paddingVertical: 16, borderRadius: 12 }}>
              <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>{t('promo.viewShop')}</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    );
  }

  const isCancelled = order.status === 'cancelled';
  const currentIndex = STATUS_ORDER.indexOf(order.status);
  const progress = isCancelled ? 0 : Math.round(((currentIndex + 1) / STATUS_ORDER.length) * 100);
  const address = order.shippingAddress || {};
  const items = order.items || [];

  return (
    <ScrollView style={{ backgroundColor: '#000' }}>
      <View style={{ width: '100%', maxWidth: 1152, alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 48 }}>
        <View style={[{ marginBottom: 32, gap: 16 }, isMedium && { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
          <View>
            <Text style={{ color: '#fff', fontSize: isMedium ? 36 : 28, fontWeight: '700' }}>{t('track.title')}</Text>
            <Text style={{ color: '#9ca3af', marginTop: 8 }}>{t('track.numberLabel')} <Text style={{ color: '#60a5fa', fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>{order.orderNumber}</Text></Text>
          </View>
          <View style={[styles.card, { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 }]}>
            <Text style={{ color: '#9ca3af', fontSize: 14 }}>{t('track.orderDate')}</Text>
            <Text style={{ color: '#fff', fontWeight: '600' }}>{fdate(order.createdAt)}</Text>
          </View>
        </View>

        {notice.text ? (
          <View style={[styles.notice, { borderColor: notice.ok ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)', backgroundColor: notice.ok ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)' }]}>
            <Text style={{ color: notice.ok ? '#4ade80' : '#f87171' }}>{notice.text}</Text>
          </View>
        ) : null}

        <View style={isWide ? { flexDirection: 'row', gap: 32, alignItems: 'flex-start' } : { gap: 32 }}>
          {/* Colonne principale */}
          <View style={isWide ? { flex: 2 } : null}>
            <View style={[styles.card, { padding: 32, shadowColor: '#000' }]}>
              {isCancelled ? (
                <View style={{ alignItems: 'center', paddingVertical: 32 }}>
                  <Ionicons name="close-circle-outline" size={64} color="#ef4444" style={{ marginBottom: 16 }} />
                  <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700', marginBottom: 8 }}>{t('track.cancelled')}</Text>
                  {order.cancelReason ? <Text style={{ color: '#9ca3af' }}>{order.cancelReason}</Text> : null}
                </View>
              ) : (
                <>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 32 }}>
                    <View>
                      <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{t('track.statusTitle')}</Text>
                      <Text style={{ color: '#9ca3af' }}>{t('track.statusSub')}</Text>
                    </View>
                    {order.trackingNumber ? (
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={{ color: '#9ca3af', fontSize: 14 }}>{t('track.trackingNo')}</Text>
                        <Text style={{ color: '#4ade80', fontWeight: '700' }}>{order.trackingNumber}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Tracker progress={progress} currentStatus={order.status} />
                </>
              )}

              {order.statusHistory?.length > 0 && (
                <View style={styles.section}>
                  <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 16 }}>{t('track.history')}</Text>
                  <View style={{ gap: 8 }}>
                    {[...order.statusHistory].reverse().map((h, i) => (
                      <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                        <Text style={{ color: '#9ca3af', fontSize: 14, textTransform: 'capitalize', flexShrink: 1 }}>{t(`status.${h.status}`, { defaultValue: h.status.replace(/_/g, ' ') })}</Text>
                        <Text style={{ color: '#9ca3af', fontSize: 14 }}>{fdatetime(h.date)}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              <View style={[styles.section, { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }]}>
                {CANCELLABLE.includes(order.status) && (
                  <Pressable onPress={handleCancel} disabled={cancelling} style={[styles.pillBtn, { backgroundColor: 'rgba(239,68,68,0.2)' }, cancelling && { opacity: 0.5 }]}>
                    <Ionicons name="close-circle-outline" size={16} color="#f87171" />
                    <Text style={{ color: '#f87171', fontSize: 14 }}>{cancelling ? t('track.cancelling') : t('track.cancelOrder')}</Text>
                  </Pressable>
                )}
                {order.status === 'delivered' && order.return?.status === 'none' && (
                  <Pressable onPress={() => setShowReturn((s) => !s)} style={[styles.pillBtn, { backgroundColor: 'rgba(249,115,22,0.2)' }]}>
                    <Ionicons name="refresh-outline" size={16} color="#fb923c" />
                    <Text style={{ color: '#fb923c', fontSize: 14 }}>{t('track.requestReturn')}</Text>
                  </Pressable>
                )}
                {order.return?.status && order.return.status !== 'none' && (
                  <View style={[styles.pillBtn, { backgroundColor: 'rgba(59,130,246,0.2)' }]}>
                    <Text style={{ color: '#60a5fa', fontSize: 14, textTransform: 'capitalize' }}>{t('track.returnStatus', { status: t(`track.ret.${order.return.status}`, { defaultValue: order.return.status.replace(/_/g, ' ') }) })}</Text>
                  </View>
                )}
              </View>

              {showReturn && (
                <View style={styles.returnBox}>
                  <Text style={styles.small}>{t('track.returnItems')}</Text>
                  <View style={{ gap: 8, marginBottom: 16 }}>
                    {items.map((item, i) => (
                      <Pressable key={i} onPress={() => setReturnItems((p) => ({ ...p, [i]: !p[i] }))} style={styles.returnItem}>
                        <View style={[styles.check, returnItems[i] && { backgroundColor: '#f97316', borderColor: '#f97316' }]}>
                          {returnItems[i] && <Ionicons name="checkmark" size={12} color="#fff" />}
                        </View>
                        <Text style={{ color: '#fff', fontSize: 14 }}>{item.name} × {item.quantity}</Text>
                      </Pressable>
                    ))}
                  </View>
                  <Text style={styles.small}>{t('track.returnReason')}</Text>
                  <TextInput
                    value={returnReason}
                    onChangeText={setReturnReason}
                    multiline
                    numberOfLines={3}
                    placeholder={t('track.returnReasonPh')}
                    placeholderTextColor="#6b7280"
                    style={styles.textarea}
                  />
                  <Pressable onPress={handleReturn} disabled={submittingReturn} style={{ alignSelf: 'flex-start', opacity: submittingReturn ? 0.5 : 1 }}>
                    <LinearGradient colors={['#f97316', '#dc2626']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 }}>
                      <Text style={{ color: '#fff', fontWeight: '500', fontSize: 14 }}>{submittingReturn ? t('track.sending') : t('track.sendRequest')}</Text>
                    </LinearGradient>
                  </Pressable>
                </View>
              )}
            </View>

            {items.length > 0 && (
              <View style={[styles.card, { padding: 32, marginTop: 32 }]}>
                <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 24 }}>{t('track.orderedItems')}</Text>
                {items.map((item, i) => (
                  <View key={i} style={[styles.itemRow, i === items.length - 1 && { borderBottomWidth: 0 }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flex: 1 }}>
                      <View style={styles.initial}><Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>{item.name?.[0] || 'P'}</Text></View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: '#fff', fontWeight: '600' }}>{item.name}</Text>
                        <Text style={{ color: '#9ca3af', fontSize: 14 }}>{t('track.qty', { n: item.quantity })}{item.size ? ` · ${t('product.size')} ${item.size}` : ''}</Text>
                      </View>
                    </View>
                    <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>{dt(item.price * item.quantity)}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Colonne latérale */}
          <View style={[isWide ? { flex: 1 } : null, { gap: 32 }]}>
            <View style={[styles.card, { padding: 24 }]}>
              <Text style={{ color: '#fff', fontWeight: '600', fontSize: 18, marginBottom: 16 }}>{t('track.deliveryInfo')}</Text>
              <Info label={t('track.recipient')}><W>{address.fullName}</W></Info>
              <Info label={t('track.contact')}><W>{address.phone}</W><W>{address.email}</W></Info>
              {order.shippingMethod === 'pickup' && order.pickupStore ? (
                <Info label={t('track.pickup')}>
                  <W>{order.pickupStore.name}</W>
                  <Text style={{ color: '#9ca3af', fontSize: 14 }}>{order.pickupStore.address?.street}, {order.pickupStore.address?.city}</Text>
                  <Text style={{ color: '#6b7280', fontSize: 12 }}>{order.pickupStore.openingHours}</Text>
                </Info>
              ) : (
                <Info label={t('contact.address')}><W>{address.street || address.address}</W><W>{address.city} {address.zipCode || address.postalCode}</W></Info>
              )}
              <Info label={t('track.paymentMethod')}><W>{order.paymentMethod === 'card' ? `💳 ${t('ck.payCard')}` : `💰 ${t('ck.payCash')}`}</W></Info>
            </View>

            <View style={[styles.card, { padding: 24 }]}>
              <Text style={{ color: '#fff', fontWeight: '600', fontSize: 18, marginBottom: 16 }}>{t('track.orderTotal')}</Text>
              <View style={{ gap: 12 }}>
                <View style={styles.tRow}><Text style={styles.gray}>{t('cart.subtotal')}</Text><Text style={styles.white}>{dt(order.subtotal)}</Text></View>
                {order.discountAmount > 0 && <View style={styles.tRow}><Text style={{ color: '#4ade80' }}>{t('cart.discount')}</Text><Text style={{ color: '#4ade80' }}>-{dt(order.discountAmount)}</Text></View>}
                <View style={styles.tRow}><Text style={styles.gray}>{t('cart.shipping')}</Text><Text style={styles.white}>{order.shippingCost === 0 ? t('ck.free') : `${order.shippingCost} DT`}</Text></View>
                <View style={styles.tRow}><Text style={styles.gray}>{t('track.vat')}</Text><Text style={styles.white}>{dt(order.tax)}</Text></View>
                <View style={[styles.tRow, { paddingTop: 16, borderTopWidth: 1, borderTopColor: '#374151', alignItems: 'center' }]}>
                  <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>{t('cart.total')}</Text>
                  <Text style={{ color: '#60a5fa', fontSize: 24, fontWeight: '700' }}>{dt(order.total)}</Text>
                </View>
              </View>
            </View>

            <View style={{ gap: 12 }}>
              <Pressable onPress={() => router.navigate('/shop')}>
                <LinearGradient colors={['#f97316', '#db2777']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingVertical: 16, borderRadius: 12, alignItems: 'center' }}>
                  <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>{t('track.continue')}</Text>
                </LinearGradient>
              </Pressable>
              {Platform.OS === 'web' && (
                <Pressable onPress={() => window.print()} style={{ paddingVertical: 16, borderWidth: 1, borderColor: '#4b5563', borderRadius: 12, alignItems: 'center' }}>
                  <Text style={{ color: '#d1d5db', fontWeight: '600', fontSize: 16 }}>{t('track.print')}</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </View>
      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#1f2937', borderRadius: 16, borderWidth: 1, borderColor: '#374151' },
  spinner: { width: 64, height: 64, borderRadius: 32, borderWidth: 4, borderColor: '#3b82f6', borderTopColor: 'transparent' },
  dot: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: '#4b5563', backgroundColor: '#374151', alignItems: 'center', justifyContent: 'center' },
  mini: { backgroundColor: '#374151', borderRadius: 12, padding: 16, alignItems: 'center' },
  section: { marginTop: 32, paddingTop: 32, borderTopWidth: 1, borderTopColor: '#374151' },
  pillBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 },
  returnBox: { marginTop: 24, backgroundColor: 'rgba(17,24,39,0.5)', borderRadius: 12, padding: 24, borderWidth: 1, borderColor: '#374151' },
  small: { color: '#9ca3af', fontSize: 14, marginBottom: 8 },
  returnItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: 'rgba(31,41,55,0.5)', borderRadius: 8 },
  check: { width: 16, height: 16, borderRadius: 4, borderWidth: 1, borderColor: '#6b7280', alignItems: 'center', justifyContent: 'center' },
  textarea: { backgroundColor: '#1f2937', borderWidth: 1, borderColor: '#374151', borderRadius: 12, padding: 12, color: '#fff', height: 92, textAlignVertical: 'top', marginBottom: 16 },
  itemRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#374151' },
  initial: { width: 64, height: 64, borderRadius: 12, backgroundColor: '#374151', alignItems: 'center', justifyContent: 'center' },
  tRow: { flexDirection: 'row', justifyContent: 'space-between' },
  gray: { color: '#9ca3af' },
  white: { color: '#fff' },
  notice: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12, marginBottom: 24, alignSelf: 'flex-start' },
});
