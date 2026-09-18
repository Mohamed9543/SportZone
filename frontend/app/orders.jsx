import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useShop } from '../context/ShopContext';
import { Button, Empty, ErrorBox, Loader } from '../components/ui';
import { errorMessage } from '../lib/api';
import { fetchMyOrders } from '../lib/services';
import { colors, formatPrice, ORDER_STATUS } from '../lib/theme';

export default function Orders() {
  const router = useRouter();
  const { user } = useShop();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!user) return setLoading(false);
    try {
      setError('');
      setOrders(await fetchMyOrders());
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger vos commandes'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  if (!user) {
    return <Empty emoji="🔒" title="Connexion requise" subtitle="Connectez-vous pour voir vos commandes." action={<Button title="Se connecter" onPress={() => router.push('/login')} style={{ alignSelf: 'stretch' }} />} />;
  }
  if (loading) return <Loader />;

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      data={orders}
      keyExtractor={(o) => o._id}
      contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor="#fff" />}
      ListHeaderComponent={<ErrorBox message={error} />}
      ListEmptyComponent={<Empty emoji="📭" title="Aucune commande" subtitle="Vos commandes apparaîtront ici." />}
      renderItem={({ item }) => {
        const st = ORDER_STATUS[item.status] || { label: item.status, color: colors.muted };
        return (
          <Pressable style={styles.card} onPress={() => router.push(`/tracking/${item._id}`)}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.num}>{item.orderNumber}</Text>
              <View style={[styles.badge, { backgroundColor: st.color }]}><Text style={styles.badgeText}>{st.label}</Text></View>
            </View>
            <Text style={{ color: colors.muted, marginTop: 6 }}>
              {new Date(item.createdAt).toLocaleDateString()} · {(item.items || []).length} article(s)
            </Text>
            <Text style={styles.total}>{formatPrice(item.total)}</Text>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 14 },
  num: { color: colors.text, fontWeight: '700' },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  total: { color: colors.text, fontWeight: '800', fontSize: 16, marginTop: 6 },
});
