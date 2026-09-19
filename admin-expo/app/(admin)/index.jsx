import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import api from '../../src/services/api';
import { useToast } from '../../src/context/ToastContext';
import { CenterSpinner, Glass, Page, useAdminLayout } from '../../src/components/common/ui';
import { C, W, rgba } from '../../src/constants/theme';
import { num } from '../../src/utils/format';

const PERIODS = [
  { value: 'day', label: 'Jour' },
  { value: 'week', label: 'Semaine' },
  { value: 'month', label: 'Mois' },
  { value: 'year', label: 'Année' },
];

const STATUS_LABELS = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  processing: 'En préparation',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

const StatCard = ({ icon, label, value, colors, width }) => (
  <Glass style={{ padding: 24, width }}>
    <View style={{ marginBottom: 12 }}>
      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.iconBox}>
        <Feather name={icon} size={20} color="#fff" />
      </LinearGradient>
    </View>
    <Text style={{ color: W(0.6), fontSize: 14, marginBottom: 4 }}>{label}</Text>
    <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{value}</Text>
  </Glass>
);

const Bar = ({ d, max }) => {
  const [show, setShow] = useState(false);
  return (
    <Pressable
      onHoverIn={() => setShow(true)}
      onHoverOut={() => setShow(false)}
      onPress={() => setShow((s) => !s)}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 8, height: '100%' }}
    >
      <Text style={{ fontSize: 12, color: W(0.5), opacity: show ? 1 : 0 }} numberOfLines={1}>{d.revenue.toFixed(0)} DT</Text>
      <LinearGradient
        colors={[C.blue500, C.purple600]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ width: '100%', borderTopLeftRadius: 8, borderTopRightRadius: 8, height: `${Math.max(4, (d.revenue / max) * 100)}%` }}
      />
      <Text style={{ fontSize: 10, color: W(0.4) }}>{d.date.slice(5)}</Text>
    </Pressable>
  );
};

export default function Dashboard() {
  const toast = useToast();
  const { isSm, isLg } = useAdminLayout();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/stats', { params: { period } });
      setStats(data.stats);
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Impossible de charger les statistiques');
    } finally {
      setLoading(false);
    }
  }, [period]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  const maxDayRevenue = stats?.salesByDay?.length ? Math.max(...stats.salesByDay.map((d) => d.revenue), 1) : 1;
  const maxStatusCount = stats?.ordersByStatus ? Math.max(...Object.values(stats.ordersByStatus), 1) : 1;
  const half = { flex: 1 };

  return (
    <Page maxWidth={1280}>
      <View style={[{ marginBottom: 32, gap: 16 }, isSm && { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
        <View>
          <Text style={styles.h1}>Dashboard</Text>
          <Text style={{ color: W(0.6) }}>Vue d'ensemble de l'activité</Text>
        </View>
        <View style={styles.periods}>
          {PERIODS.map((p) => (
            <Pressable key={p.value} onPress={() => setPeriod(p.value)}>
              {period === p.value ? (
                <LinearGradient colors={C.purpleBlue} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.periodBtn}>
                  <Text style={{ color: '#fff', fontSize: 14, fontWeight: '500' }}>{p.label}</Text>
                </LinearGradient>
              ) : (
                <View style={styles.periodBtn}><Text style={{ color: W(0.6), fontSize: 14, fontWeight: '500' }}>{p.label}</Text></View>
              )}
            </Pressable>
          ))}
        </View>
      </View>

      {loading || !stats ? (
        <CenterSpinner py={128} size={64} />
      ) : (
        <>
          {/* KPI : grid-cols-2 lg:grid-cols-4 gap-4 */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 32 }}>
            {[
              ['dollar-sign', "Chiffre d'affaires total", `${num(stats.totalRevenue)} DT`, [C.green500, C.emerald600]],
              ['shopping-bag', 'Commandes totales', stats.totalOrders, [C.blue500, C.cyan600]],
              ['package', 'Produits actifs', stats.totalProducts, [C.purple500, C.pink600]],
              ['users', 'Utilisateurs', stats.totalUsers, [C.orange500, C.red600]],
            ].map(([icon, label, value, colors]) => (
              <StatCard key={label} icon={icon} label={label} value={value} colors={colors} width={isLg ? '23.5%' : '48%'} />
            ))}
          </View>

          <View style={[{ gap: 24, marginBottom: 32 }, isLg && { flexDirection: 'row' }]}>
            <Glass style={[{ padding: 24 }, isLg && half]}>
              <View style={styles.h3Row}>
                <Feather name="trending-up" size={18} color="#fff" />
                <Text style={styles.h3}>Ventes ({PERIODS.find((p) => p.value === period)?.label.toLowerCase()})</Text>
              </View>
              {stats.salesByDay.length === 0 ? (
                <Text style={{ color: W(0.4), fontSize: 14, paddingVertical: 48, textAlign: 'center' }}>Aucune vente sur cette période</Text>
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 192 }}>
                  {stats.salesByDay.map((d) => <Bar key={d.date} d={d} max={maxDayRevenue} />)}
                </View>
              )}
              <View style={styles.chartFoot}>
                <Text style={{ color: W(0.6), fontSize: 14 }}>{stats.periodOrders} commande{stats.periodOrders > 1 ? 's' : ''}</Text>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>{num(stats.periodRevenue)} DT</Text>
              </View>
            </Glass>

            <Glass style={[{ padding: 24 }, isLg && half]}>
              <Text style={[styles.h3, { marginBottom: 24 }]}>Commandes par statut</Text>
              <View style={{ gap: 12 }}>
                {Object.entries(stats.ordersByStatus).map(([status, count]) => (
                  <View key={status} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Text style={{ width: 112, fontSize: 14, color: W(0.6) }}>{STATUS_LABELS[status] || status}</Text>
                    <View style={styles.track}>
                      <LinearGradient colors={[C.purple500, C.blue500]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 12, borderRadius: 6, width: `${(count / maxStatusCount) * 100}%` }} />
                    </View>
                    <Text style={{ width: 32, textAlign: 'right', color: '#fff', fontWeight: '500', fontSize: 14 }}>{count}</Text>
                  </View>
                ))}
              </View>
            </Glass>
          </View>

          <View style={[{ gap: 24 }, isLg && { flexDirection: 'row' }]}>
            <Glass style={[{ padding: 24 }, isLg && half]}>
              <View style={styles.h3Row}>
                <Feather name="star" size={18} color="#fff" />
                <Text style={styles.h3}>Produits populaires</Text>
              </View>
              {stats.topProducts.length === 0 ? (
                <Text style={{ color: W(0.4), fontSize: 14 }}>Aucun produit</Text>
              ) : (
                <View style={{ gap: 12 }}>
                  {stats.topProducts.map((p) => (
                    <View key={p._id} style={styles.topRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: '#fff', fontWeight: '500' }}>{p.name}</Text>
                        <Text style={{ color: W(0.5), fontSize: 12 }}>{p.reviewsCount} avis · {p.rating.toFixed(1)} ★</Text>
                      </View>
                      <Text style={{ color: '#fff', fontWeight: '700' }}>{num(p.price)} DT</Text>
                    </View>
                  ))}
                </View>
              )}
            </Glass>

            <Glass style={[{ padding: 24 }, isLg && half]}>
              <Text style={[styles.h3, { marginBottom: 24 }]}>À traiter</Text>
              <View style={{ gap: 12 }}>
                <View style={[styles.todo, { backgroundColor: rgba(C.yellow500, 0.1), borderColor: rgba(C.yellow500, 0.2) }]}>
                  <Text style={{ color: C.yellow300, fontSize: 14 }}>Commandes en attente</Text>
                  <Text style={{ color: C.yellow300, fontWeight: '700' }}>{stats.ordersByStatus.pending}</Text>
                </View>
                <View style={[styles.todo, { backgroundColor: rgba(C.blue500, 0.1), borderColor: rgba(C.blue500, 0.2) }]}>
                  <Text style={{ color: C.blue300, fontSize: 14 }}>Avis à modérer</Text>
                  <Text style={{ color: C.blue300, fontWeight: '700' }}>{stats.pendingReviews}</Text>
                </View>
              </View>
            </Glass>
          </View>
        </>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  h1: { color: '#fff', fontSize: 30, fontWeight: '900', marginBottom: 4 },
  periods: { flexDirection: 'row', gap: 8, backgroundColor: W(0.05), borderWidth: 1, borderColor: W(0.1), borderRadius: 12, padding: 4, alignSelf: 'flex-start' },
  periodBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  iconBox: { padding: 12, borderRadius: 12, alignSelf: 'flex-start' },
  h3Row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 24 },
  h3: { color: '#fff', fontSize: 18, fontWeight: '700' },
  chartFoot: { marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: W(0.1), flexDirection: 'row', justifyContent: 'space-between' },
  track: { flex: 1, height: 12, backgroundColor: W(0.05), borderRadius: 6, overflow: 'hidden' },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, backgroundColor: W(0.05), borderRadius: 12 },
  todo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, borderWidth: 1, borderRadius: 12 },
});
