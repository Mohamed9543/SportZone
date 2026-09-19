import React, { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import api, { API_BASE_URL } from '../../src/services/api';
import { useToast } from '../../src/context/ToastContext';
import { GradientButton, GradientText, Page, Select, Spinner, useAdminLayout } from '../../src/components/common/ui';
import { C, rgba } from '../../src/constants/theme';
import { fdatetime } from '../../src/utils/format';
import { getStatusText, openInvoice } from '../../src/utils/invoice';

// bg-gradient-to-br from-gray-800/80 to-gray-900/80 + bordure blue-500/10 + rounded-2xl
const OCard = ({ children, style, border = rgba(C.blue500, 0.1), radius = 16 }) => (
  <LinearGradient
    colors={[rgba(C.gray800, 0.8), rgba(C.gray900, 0.8)]}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={[{ borderRadius: radius, borderWidth: 1, borderColor: border, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 12, elevation: 6 }, style]}
  >
    {children}
  </LinearGradient>
);

const STATUS_STYLE = {
  pending: { bg: rgba(C.yellow500, 0.2), color: C.yellow400, border: rgba(C.yellow500, 0.3), icon: 'clock' },
  processing: { bg: rgba(C.blue500, 0.2), color: C.blue400, border: rgba(C.blue500, 0.3), icon: 'package' },
  delivered: { bg: rgba(C.green500, 0.2), color: C.green400, border: rgba(C.green500, 0.3), icon: 'check-circle' },
  shipped: { bg: rgba(C.purple500, 0.2), color: C.purple400, border: rgba(C.purple500, 0.3), icon: 'package' },
  cancelled: { bg: rgba(C.red500, 0.2), color: C.red400, border: rgba(C.red500, 0.3), icon: 'x-circle' },
};
const STATUS_DEFAULT = { bg: rgba(C.gray500, 0.2), color: C.gray400, border: rgba(C.gray500, 0.3), icon: null };

const STATUS_OPTIONS = [
  { value: 'pending', label: 'En Attente' },
  { value: 'processing', label: 'En Traitement' },
  { value: 'shipped', label: 'Expédiée' },
  { value: 'delivered', label: 'Livrée' },
  { value: 'cancelled', label: 'Annulée' },
];

const paymentLabel = (m) => (m === 'cash' ? 'Espèces' : m === 'card' ? 'Carte' : m === 'bank_transfer' ? 'Virement' : 'Paiement');

const computeStats = (list) => {
  const total = list.length;
  const count = (s) => list.filter((o) => o.status === s).length;
  return {
    total,
    pending: count('pending'),
    processing: count('processing'),
    delivered: count('delivered'),
    cancelled: count('cancelled'),
    revenue: list.filter((o) => o.status === 'delivered').reduce((sum, o) => sum + o.total, 0),
    averageOrder: total > 0 ? Math.round(list.reduce((sum, o) => sum + o.total, 0) / total) : 0,
  };
};

const InfoRow = ({ label, children }) => (
  <View style={{ marginBottom: 12 }}>
    <Text style={{ color: C.gray400, fontSize: 14 }}>{label}</Text>
    {children}
  </View>
);

export default function Orders() {
  const toast = useToast();
  const { isSm, isLg } = useAdminLayout();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const stats = computeStats(orders);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get('/orders');
      if (response.data.success) {
        const ordersData = response.data.orders || [];
        const formatted = ordersData.map((order) => ({
          id: order._id || order.id,
          orderNumber: order.orderNumber || `CMD-${order._id?.slice(-6) || 'N/A'}`,
          customer: order.customer || order.user?.name || order.user?.email || 'Client',
          email: order.email || order.user?.email || 'Non spécifié',
          phone: order.phone || order.shippingAddress?.phone || 'Non spécifié',
          address:
            order.address ||
            order.shippingAddress?.address ||
            `${order.shippingAddress?.street || ''}, ${order.shippingAddress?.city || ''}` ||
            'Adresse non spécifiée',
          city: order.city || order.shippingAddress?.city || '',
          postalCode: order.postalCode || order.shippingAddress?.postalCode || '',
          country: order.country || order.shippingAddress?.country || 'Tunisia',
          products: order.products || order.items || [],
          total: order.totalPrice || order.total || 0,
          subtotal: order.itemsPrice || 0,
          tax: order.taxPrice || 0,
          shipping: order.shippingPrice || 0,
          status: order.status || 'pending',
          paymentMethod: order.paymentMethod || 'cash',
          paymentStatus: order.paymentStatus || 'pending',
          createdAt: order.createdAt || new Date().toISOString(),
          updatedAt: order.updatedAt || new Date().toISOString(),
          isPaid: order.isPaid || false,
          isDelivered: order.isDelivered || false,
          notes: order.notes || '',
        }));
        setOrders(formatted);
      } else {
        toast.error('Erreur lors du chargement des commandes');
      }
    } catch (error) {
      console.error('❌ Erreur de connexion à l\'API:', error);
      if (error.response?.status === 403) {
        toast.error("Accès refusé : votre compte n'a pas les droits administrateur.");
      } else {
        toast.error("Impossible de se connecter au serveur. Vérifiez que le backend est en cours d'exécution.");
      }
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const response = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      if (response.data.success) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
        toast.success(`Statut de la commande #${orderId} mis à jour: ${getStatusText(newStatus)}`, { autoClose: 3000 });
      } else {
        toast.error('Erreur lors de la mise à jour du statut');
      }
    } catch {
      toast.error('Erreur de connexion au serveur');
    }
  };

  const handleGenerateInvoice = async (order) => {
    try {
      const ok = await openInvoice(order);
      if (!ok) toast.error("Impossible d'ouvrir la facture : autorisez les pop-ups pour ce site.");
    } catch {
      toast.error("Impossible d'ouvrir la facture");
    }
  };

  const handleTrackOrder = (order) => {
    toast.info(`Suivi activé pour la commande ${order.orderNumber}`, { autoClose: 3000 });
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 30000); // rafraîchissement toutes les 30 s (comme le Web)
    return () => clearInterval(interval);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filteredOrders = selectedStatus === 'all' ? orders : orders.filter((o) => o.status === selectedStatus);

  if (loading) {
    return (
      <Page colors={C.ordersBg} maxWidth={1280} padding={isSm ? 24 : 16}>
        <View style={{ alignItems: 'center', justifyContent: 'center', height: 384 }}>
          <Spinner size={64} color={C.blue500} />
          <Text style={{ color: C.gray400, marginTop: 16 }}>Chargement des commandes...</Text>
        </View>
      </Page>
    );
  }

  const statCards = [
    ['shopping-bag', 'Total Commandes', stats.total, C.blue500, [C.blue500, C.purple500], C.blue400],
    ['clock', 'En Attente', stats.pending, C.yellow500, [C.yellow500, C.orange500], C.yellow400],
    ['package', 'En Traitement', stats.processing, C.blue500, [C.blue500, C.cyan500], C.blue400],
    ['check-circle', 'Livrées', stats.delivered, C.green500, [C.green500, C.emerald600], C.green400],
    ['dollar-sign', 'Revenu Total', `${stats.revenue.toFixed(2)} DT`, C.purple500, [C.purple500, C.pink500], C.purple400],
  ];

  const filters = [
    ['all', 'shopping-bag', `Toutes (${stats.total})`, [C.blue600, C.purple600]],
    ['pending', 'clock', `En Attente (${stats.pending})`, [C.yellow600, '#ea580c']],
    ['processing', 'package', `En Traitement (${stats.processing})`, [C.blue600, C.cyan600]],
    ['delivered', 'check-circle', `Livrées (${stats.delivered})`, [C.green600, C.emerald600]],
    ['cancelled', 'x-circle', `Annulées (${stats.cancelled})`, [C.red600, C.pink600]],
  ];

  return (
    <Page colors={C.ordersBg} maxWidth={1280} padding={isSm ? 24 : 16}>
      {/* En-tête */}
      <View style={{ marginBottom: 32 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, gap: 12, flexWrap: 'wrap' }}>
          <View style={{ flexShrink: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <Feather name="shopping-bag" size={32} color={C.blue400} />
              <Text style={{ color: '#fff', fontSize: 36, fontWeight: '700', flexShrink: 1 }}>Gestion des Commandes</Text>
            </View>
            <Text style={{ color: C.gray400, fontSize: 18 }}>Données en direct depuis le backend</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <GradientButton colors={[C.blue600, C.purple600]} px={16} py={8} onPress={fetchOrders} icon={<Feather name="refresh-cw" size={16} color="#fff" />} textStyle={{ fontWeight: '400' }}>
              Actualiser
            </GradientButton>
            <Pressable
              onPress={() => Linking.openURL(`${API_BASE_URL}/api/debug/orders`)}
              style={[styles.ghost, { paddingHorizontal: 16, paddingVertical: 8 }]}
            >
              <Feather name="code" size={16} color={C.gray300} />
              <Text style={{ color: C.gray300, fontSize: 16 }}>Voir API</Text>
            </Pressable>
          </View>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 32 }}>
          {statCards.map(([icon, label, value, border, gradient, color]) => (
            <OCard key={label} border={rgba(border, 0.1)} style={{ padding: 20, width: isLg ? '19%' : isSm ? '48.5%' : '100%', flexGrow: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                <LinearGradient colors={[rgba(gradient[0], 0.2), rgba(gradient[1], 0.2)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 12, borderRadius: 12 }}>
                  <Feather name={icon} size={24} color={color} />
                </LinearGradient>
                <View style={{ flexShrink: 1 }}>
                  <Text style={{ color: C.gray400, fontSize: 14 }}>{label}</Text>
                  <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{value}</Text>
                </View>
              </View>
            </OCard>
          ))}
        </View>
      </View>

      {/* Filtres */}
      <OCard style={{ padding: 24, marginBottom: 32 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.blue500 }} />
            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>Filtrez les Commandes</Text>
          </View>
          <Text style={{ color: C.gray400, fontSize: 14 }}>
            {filteredOrders.length} commande{filteredOrders.length !== 1 ? 's' : ''} trouvée{filteredOrders.length !== 1 ? 's' : ''}
            {stats.cancelled > 0 && ` • Annulées (${stats.cancelled})`}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {filters.map(([key, icon, label, colors]) => {
            const active = selectedStatus === key;
            const inner = (
              <>
                <Feather name={icon} size={16} color={active ? '#fff' : C.gray400} />
                <Text style={{ color: active ? '#fff' : C.gray400, fontWeight: '500', fontSize: 16 }}>{label}</Text>
              </>
            );
            return (
              <Pressable key={key} onPress={() => setSelectedStatus(key)}>
                {active ? (
                  <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.filterBtn}>{inner}</LinearGradient>
                ) : (
                  <View style={[styles.filterBtn, { backgroundColor: rgba(C.gray800, 0.6), borderWidth: 1, borderColor: C.gray700 }]}>{inner}</View>
                )}
              </Pressable>
            );
          })}
        </View>
      </OCard>

      {/* Liste des commandes */}
      <View style={{ gap: 24 }}>
        {filteredOrders.map((order) => {
          const st = STATUS_STYLE[order.status] || STATUS_DEFAULT;
          return (
            <OCard key={order.id} style={{ padding: 24 }}>
              <View style={[{ marginBottom: 24, gap: 16 }, isLg && { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
                <View style={{ flexShrink: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8, flexWrap: 'wrap' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Feather name="hash" size={16} color={C.blue400} />
                      <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>{order.orderNumber}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: st.bg, borderColor: st.border }]}>
                      {st.icon ? <Feather name={st.icon} size={14} color={st.color} /> : null}
                      <Text style={{ color: st.color, fontSize: 14, fontWeight: '500', textTransform: 'capitalize' }}>{getStatusText(order.status)}</Text>
                    </View>
                    {order.isPaid && (
                      <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: rgba(C.green500, 0.2) }}>
                        <Text style={{ color: C.green400, fontSize: 12, fontWeight: '500' }}>Payée</Text>
                      </View>
                    )}
                  </View>
                  <Text style={{ color: C.gray400, fontSize: 14 }}>
                    Créée: {fdatetime(order.createdAt)}
                    {order.updatedAt !== order.createdAt && ` • Mise à jour: ${fdatetime(order.updatedAt)}`}
                  </Text>
                </View>
                <View style={isLg ? { alignItems: 'flex-end' } : null}>
                  <GradientText colors={[C.blue400, C.purple500]} style={{ fontSize: 30, fontWeight: '700' }}>{order.total.toFixed(2)} DT</GradientText>
                  <Text style={{ color: C.gray400, fontSize: 14 }}>{paymentLabel(order.paymentMethod)} • Montant Total</Text>
                </View>
              </View>

              <View style={[{ gap: 24, marginBottom: 24 }, isLg && { flexDirection: 'row' }]}>
                {/* Informations client */}
                <View style={[{ gap: 16 }, isLg && { flex: 1 }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Feather name="user" size={20} color={C.blue400} />
                    <Text style={{ color: '#fff', fontWeight: '500', fontSize: 18 }}>Informations Client</Text>
                  </View>
                  <View style={styles.inner}>
                    <InfoRow label="Nom"><Text style={{ color: '#fff', fontWeight: '500' }}>{order.customer}</Text></InfoRow>
                    <InfoRow label="Email">
                      <View style={styles.iconLine}><Feather name="mail" size={14} color={C.blue400} /><Text style={{ color: '#fff', flexShrink: 1 }}>{order.email}</Text></View>
                    </InfoRow>
                    <InfoRow label="Téléphone">
                      <View style={styles.iconLine}><Feather name="phone" size={14} color={C.blue400} /><Text style={{ color: '#fff' }}>{order.phone}</Text></View>
                    </InfoRow>
                    <InfoRow label="Adresse">
                      <View style={[styles.iconLine, { alignItems: 'flex-start' }]}>
                        <Feather name="map-pin" size={14} color={C.blue400} style={{ marginTop: 2 }} />
                        <Text style={{ color: '#fff', flexShrink: 1 }}>
                          {order.address}
                          {order.city ? `\n${order.city}, ${order.postalCode}` : ''}
                          {order.country ? `\n${order.country}` : ''}
                        </Text>
                      </View>
                    </InfoRow>
                  </View>
                </View>

                {/* Produits commandés */}
                <View style={isLg ? { flex: 2 } : null}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                    <Feather name="package" size={20} color={C.blue400} />
                    <Text style={{ color: '#fff', fontWeight: '500', fontSize: 18 }}>Produits Commandés ({order.products.length})</Text>
                  </View>
                  <View style={{ gap: 12 }}>
                    {Array.isArray(order.products) &&
                      order.products.map((product, idx) => (
                        <View key={idx} style={styles.productRow}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flex: 1 }}>
                            <LinearGradient colors={[C.gray800, '#000']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.thumb}>
                              {product.image ? (
                                <Image source={{ uri: product.image }} style={{ width: '100%', height: '100%', borderRadius: 8 }} contentFit="cover" />
                              ) : (
                                <Feather name="package" size={24} color={C.gray400} />
                              )}
                            </LinearGradient>
                            <View style={{ flexShrink: 1 }}>
                              <Text style={{ color: '#fff', fontWeight: '500' }}>{product.name || 'Produit sans nom'}</Text>
                              <Text style={{ color: C.gray400, fontSize: 14 }}>
                                Quantité: {product.quantity || 1} × {product.price ? product.price.toFixed(2) : '0.00'} DT
                                {product._id ? `\nID: ${product._id.slice(0, 8)}...` : ''}
                              </Text>
                            </View>
                          </View>
                          <View style={{ alignItems: 'flex-end', marginLeft: 8 }}>
                            <Text style={{ color: '#fff', fontWeight: '700' }}>{((product.price || 0) * (product.quantity || 1)).toFixed(2)} DT</Text>
                            <Text style={{ color: C.gray400, fontSize: 14 }}>Sous-total</Text>
                          </View>
                        </View>
                      ))}

                    {order.notes ? (
                      <View style={{ padding: 12, backgroundColor: rgba(C.yellow500, 0.1), borderWidth: 1, borderColor: rgba(C.yellow500, 0.2), borderRadius: 12 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Feather name="info" size={16} color={C.yellow400} />
                          <Text style={{ color: C.yellow400, fontSize: 14, flexShrink: 1 }}><Text style={{ fontWeight: '700' }}>Note:</Text> {order.notes}</Text>
                        </View>
                      </View>
                    ) : null}

                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTopWidth: 1, borderTopColor: C.gray700 }}>
                      <View style={{ gap: 4 }}>
                        <Text style={styles.gray14}>Total produits: {order.products.length}</Text>
                        {order.subtotal > 0 && <Text style={styles.gray14}>Sous-total: {order.subtotal.toFixed(2)} DT</Text>}
                        {order.tax > 0 && <Text style={styles.gray14}>Taxe: {order.tax.toFixed(2)} DT</Text>}
                        {order.shipping > 0 && <Text style={styles.gray14}>Livraison: {order.shipping.toFixed(2)} DT</Text>}
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>Total: {order.total.toFixed(2)} DT</Text>
                        <Text style={styles.gray14}>TTC</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>

              {/* Actions */}
              <View style={[{ paddingTop: 24, borderTopWidth: 1, borderTopColor: C.gray700, gap: 16 }, isLg && { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
                <Text style={styles.gray14}>
                  <Text style={{ color: '#fff' }}>ID: {order.id.slice(0, 8)}...</Text> • Créée le: {fdatetime(order.createdAt).split(' ')[0]}
                </Text>
                <View style={[{ gap: 12 }, isSm && { flexDirection: 'row', alignItems: 'center' }]}>
                  <Select
                    value={order.status}
                    options={STATUS_OPTIONS}
                    onChange={(v) => handleStatusChange(order.id, v)}
                    style={{ backgroundColor: rgba(C.gray900, 0.6), borderColor: C.gray600, minWidth: 190 }}
                  />
                  <GradientButton colors={[C.blue600, C.purple600]} px={24} py={12} onPress={() => handleGenerateInvoice(order)}>Générer Facture</GradientButton>
                  <Pressable onPress={() => handleTrackOrder(order)} style={[styles.ghost, { paddingHorizontal: 24, paddingVertical: 12, justifyContent: 'center' }]}>
                    <Text style={{ color: '#fff', fontWeight: '500', fontSize: 16 }}>Suivre Commande</Text>
                  </Pressable>
                </View>
              </View>
            </OCard>
          );
        })}
      </View>

      {/* Aucune commande */}
      {filteredOrders.length === 0 && (
        <OCard style={{ padding: 48, alignItems: 'center' }}>
          <View style={styles.emptyIcon}><Feather name="package" size={40} color={C.blue400} /></View>
          <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700', marginBottom: 12 }}>Aucune Commande Trouvée</Text>
          <Text style={{ color: C.gray400, maxWidth: 448, textAlign: 'center', marginBottom: 32 }}>
            {orders.length === 0
              ? "Aucune commande n'a été trouvée dans le système. Les nouvelles commandes apparaîtront ici automatiquement."
              : 'Aucune commande ne correspond à vos filtres actuels. Essayez de modifier les filtres ou revenez plus tard.'}
          </Text>
          <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <GradientButton colors={[C.blue600, C.purple600]} px={32} py={12} onPress={() => setSelectedStatus('all')} textStyle={{ fontWeight: '700' }}>Voir Toutes les Commandes</GradientButton>
            <Pressable onPress={() => Linking.openURL(`${API_BASE_URL}/api/debug/create-test-order`)} style={[styles.ghost, { paddingHorizontal: 32, paddingVertical: 12 }]}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Créer Commande Test</Text>
            </Pressable>
          </View>
        </OCard>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  ghost: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: rgba(C.gray800, 0.6), borderWidth: 1, borderColor: C.gray700, borderRadius: 12 },
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  inner: { padding: 16, backgroundColor: rgba(C.gray900, 0.5), borderRadius: 12, borderWidth: 1, borderColor: C.gray700 },
  iconLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  productRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: rgba(C.gray900, 0.5), borderRadius: 12, borderWidth: 1, borderColor: C.gray700 },
  thumb: { width: 48, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  gray14: { color: C.gray400, fontSize: 14 },
  emptyIcon: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', marginBottom: 24, backgroundColor: rgba(C.blue500, 0.1), borderWidth: 1, borderColor: rgba(C.blue500, 0.2) },
});
