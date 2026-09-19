import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import api from '../../src/services/api';
import { useToast } from '../../src/context/ToastContext';
import { CenterSpinner, Glass, Page } from '../../src/components/common/ui';
import { C, W, rgba } from '../../src/constants/theme';
import { fdatetimeFull } from '../../src/utils/format';

const STATUS_LABELS = {
  requested: 'Demande envoyée',
  accepted: 'Acceptée',
  in_transit: 'En retour',
  received: 'Reçue',
  refunded: 'Remboursée',
  rejected: 'Refusée',
};

const tone = (color, text) => ({ bg: rgba(color, 0.2), text, border: rgba(color, 0.3) });
const STATUS_COLORS = {
  requested: tone(C.yellow500, C.yellow300),
  accepted: tone(C.blue500, C.blue300),
  in_transit: tone(C.purple500, C.purple300),
  received: tone(C.cyan500, C.cyan300),
  refunded: tone(C.green500, C.green300),
  rejected: tone(C.red500, C.red300),
};

const NEXT_STATUSES = {
  requested: ['accepted', 'rejected'],
  accepted: ['in_transit', 'rejected'],
  in_transit: ['received'],
  received: ['refunded'],
  refunded: [],
  rejected: [],
};

export default function Returns() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders/returns', { params: { status: filter } });
      setOrders(data.orders || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Impossible de charger les retours');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateStatus = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await api.put(`/orders/${orderId}/return`, { status });
      toast.success(`Retour mis à jour : ${STATUS_LABELS[status]}`);
      load();
    } catch {
      toast.error('Impossible de mettre à jour ce retour');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <Page maxWidth={1024}>
      <View style={{ marginBottom: 32 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Feather name="rotate-ccw" size={24} color="#fff" />
          <Text style={styles.h1}>Retours & remboursements</Text>
        </View>
        <Text style={{ color: W(0.6) }}>{orders.length} demande{orders.length > 1 ? 's' : ''}</Text>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
        {['all', ...Object.keys(STATUS_LABELS)].map((s) => (
          <Pressable key={s} onPress={() => setFilter(s)} style={[styles.chip, { backgroundColor: filter === s ? C.purple600 : W(0.05) }]}>
            <Text style={{ fontSize: 14, color: filter === s ? '#fff' : W(0.6) }}>{s === 'all' ? 'Toutes' : STATUS_LABELS[s]}</Text>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <CenterSpinner py={80} size={48} />
      ) : orders.length === 0 ? (
        <Glass style={{ padding: 48, alignItems: 'center' }}>
          <Feather name="package" size={40} color={W(0.4)} style={{ marginBottom: 16 }} />
          <Text style={{ color: W(0.4) }}>Aucune demande de retour</Text>
        </Glass>
      ) : (
        <View style={{ gap: 16 }}>
          {orders.map((order) => {
            const sc = STATUS_COLORS[order.return.status];
            return (
              <Glass key={order._id} style={{ padding: 24 }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                  <View style={{ flexShrink: 1 }}>
                    <Text style={{ fontFamily: 'monospace', color: C.purple300, fontWeight: '700', fontSize: 16 }}>{order.orderNumber}</Text>
                    <Text style={{ color: W(0.6), fontSize: 14 }}>{order.shippingAddress?.fullName} · {order.shippingAddress?.email}</Text>
                  </View>
                  <View style={[styles.status, { backgroundColor: sc.bg, borderColor: sc.border }]}>
                    <Text style={{ color: sc.text, fontSize: 12 }}>{STATUS_LABELS[order.return.status]}</Text>
                  </View>
                </View>
                <Text style={{ color: W(0.8), fontSize: 14, marginBottom: 12 }}><Text style={{ color: W(0.5) }}>Motif :</Text> {order.return.reason || '—'}</Text>
                <Text style={{ color: W(0.5), fontSize: 12, marginBottom: 16 }}>Demandé le {fdatetimeFull(order.return.requestedAt)}</Text>

                {NEXT_STATUSES[order.return.status]?.length > 0 && (
                  <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                    {NEXT_STATUSES[order.return.status].map((next) => {
                      const nc = STATUS_COLORS[next];
                      return (
                        <Pressable
                          key={next}
                          onPress={() => updateStatus(order._id, next)}
                          disabled={updating === order._id}
                          style={[styles.next, { backgroundColor: nc.bg, borderColor: nc.border, opacity: updating === order._id ? 0.5 : 1 }]}
                        >
                          <Text style={{ color: nc.text, fontSize: 14 }}>→ {STATUS_LABELS[next]}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </Glass>
            );
          })}
        </View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  h1: { color: '#fff', fontSize: 30, fontWeight: '900', flexShrink: 1 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999 },
  status: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999, borderWidth: 1 },
  next: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
});
