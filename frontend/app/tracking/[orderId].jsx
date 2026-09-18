import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Card, Empty, Loader, Row } from '../../components/ui';
import { errorMessage } from '../../lib/api';
import { cancelOrder, fetchOrderById } from '../../lib/services';
import { colors, formatPrice, ORDER_STATUS } from '../../lib/theme';

const FLOW = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];

export default function Tracking() {
  const { orderId } = useLocalSearchParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    try {
      setError('');
      setOrder(await fetchOrderById(orderId));
    } catch (e) {
      setError(errorMessage(e, 'Commande introuvable'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [orderId]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <Loader />;
  if (!order) return <Empty emoji="📦" title="Commande introuvable" subtitle={error} action={<Button title="Accueil" onPress={() => router.replace('/')} style={{ alignSelf: 'stretch' }} />} />;

  const cancelled = order.status === 'cancelled';
  const currentIdx = FLOW.indexOf(order.status);
  const canCancel = ['pending', 'confirmed'].includes(order.status);
  const st = ORDER_STATUS[order.status] || { label: order.status, color: colors.muted };

  const doCancel = () =>
    Alert.alert('Annuler la commande', 'Cette action est irréversible.', [
      { text: 'Non' },
      {
        text: 'Oui, annuler',
        style: 'destructive',
        onPress: async () => {
          setCancelling(true);
          try {
            setOrder(await cancelOrder(order._id));
          } catch (e) {
            Alert.alert('Erreur', errorMessage(e, "Impossible d'annuler la commande"));
          } finally {
            setCancelling(false);
          }
        },
      },
    ]);

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor="#fff" />}
    >
      <Card style={{ alignItems: 'center', marginBottom: 16 }}>
        <Text style={{ fontSize: 40 }}>{cancelled ? '❌' : order.status === 'delivered' ? '✅' : '📦'}</Text>
        <Text style={styles.title}>Commande {order.orderNumber}</Text>
        <View style={[styles.badge, { backgroundColor: st.color }]}><Text style={{ color: '#fff', fontWeight: '700' }}>{st.label}</Text></View>
        {order.trackingNumber ? <Text style={{ color: colors.muted, marginTop: 8 }}>Suivi : {order.trackingNumber}</Text> : null}
      </Card>

      {!cancelled && (
        <Card style={{ marginBottom: 16 }}>
          {FLOW.map((s, i) => {
            const done = i <= currentIdx;
            return (
              <View key={s} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 36 }}>
                <View style={{ alignItems: 'center', width: 24, marginRight: 12 }}>
                  <View style={[styles.dot, done && { backgroundColor: colors.primary }]} />
                </View>
                <Text style={{ color: done ? colors.text : colors.muted, fontWeight: i === currentIdx ? '700' : '400' }}>{ORDER_STATUS[s].label}</Text>
              </View>
            );
          })}
        </Card>
      )}

      <Card style={{ marginBottom: 16 }}>
        <Text style={styles.h}>Articles</Text>
        {(order.items || []).map((i, idx) => (
          <Row key={idx} label={`${i.quantity} × ${i.name}`} value={formatPrice(i.price * i.quantity)} />
        ))}
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <Row label="Sous-total" value={formatPrice(order.subtotal)} />
        {order.discountAmount > 0 && <Row label="Réduction" value={`-${formatPrice(order.discountAmount)}`} color={colors.success} />}
        <Row label="Livraison" value={order.shippingCost ? formatPrice(order.shippingCost) : 'Gratuit'} />
        <Row label="TVA" value={formatPrice(order.tax)} />
        <Row label="Total" value={formatPrice(order.total)} bold />
      </Card>

      {order.shippingAddress && (
        <Card style={{ marginBottom: 16 }}>
          <Text style={styles.h}>Adresse de livraison</Text>
          <Text style={{ color: colors.muted }}>{order.shippingAddress.fullName || `${order.shippingAddress.firstName || ''} ${order.shippingAddress.lastName || ''}`}</Text>
          <Text style={{ color: colors.muted }}>{order.shippingAddress.address || order.shippingAddress.street}, {order.shippingAddress.zipCode} {order.shippingAddress.city}</Text>
        </Card>
      )}

      {canCancel && <Button title="Annuler la commande" variant="danger" onPress={doCancel} loading={cancelling} />}
      <View style={{ height: 10 }} />
      <Button title="Continuer mes achats" variant="outline" onPress={() => router.replace('/shop')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 18, fontWeight: '800', marginVertical: 8 },
  badge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 14 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: colors.border },
  h: { color: colors.text, fontWeight: '700', marginBottom: 8 },
});
