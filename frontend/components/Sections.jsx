import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../context/ShopContext';
import { fetchProductById, fetchRecommendations } from '../lib/services';
import { useRecentlyViewed } from '../lib/recent';
import { productImage } from './ProductCard';
import { useTranslation } from 'react-i18next';
import { colors, formatPrice, GRADIENT_BTN } from '../lib/theme';
import { cellWidth, useLayout, useMeasuredWidth } from './Layout';

const Stars1 = ({ rating }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
    <Ionicons name="star" size={12} color="#facc15" />
    <Text style={{ color: '#6b7280', fontSize: 12 }}>{(rating || 0).toFixed(1)}</Text>
  </View>
);

// « Nos coups de cœur » / « Recommandé pour vous » — cartes compactes (RecommendedProducts du site).
export const RecommendedProducts = ({ title, exclude = [], limit = 4, noBorder, columns, compact }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { isWide } = useLayout();
  const [gridW, onGridLayout] = useMeasuredWidth(Math.max(0, Math.min(useLayout().width, 1280) - 48 - 20));
  const cols = columns || (isWide ? 4 : 2);
  const cardW = gridW ? cellWidth(gridW, cols, 20) : 0;
  const { addToCart, user } = useShop();
  const [products, setProducts] = useState([]);
  const [personalized, setPersonalized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState(null);
  const excludeKey = exclude.join(',');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchRecommendations({ limit, exclude })
      .then((data) => {
        if (cancelled) return;
        setProducts(data.products || []);
        setPersonalized(!!data.personalized);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, excludeKey, limit]);

  if (!loading && products.length === 0) return null;

  const add = (p) => {
    if (!p.stock) return;
    addToCart({ id: p._id, name: p.name, price: p.price, image: productImage(p), category: p.category, brand: p.brand }, 1);
    setAddedId(p._id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <View style={[styles.block, noBorder && { borderTopWidth: 0, marginTop: 0 }, compact && { paddingTop: 0 }]}>
      <View style={styles.head}>
        <Ionicons name="sparkles-outline" size={24} color="#c084fc" />
        <Text style={styles.h2}>{personalized ? (title || t('sections.recommended')) : t('sections.favorites')}</Text>
      </View>
      {loading ? (
        <ActivityIndicator color="#a855f7" style={{ paddingVertical: 30 }} />
      ) : (
        <View onLayout={onGridLayout} style={[styles.grid, { width: '100%' }]}>
          {products.map((p) => (
            <View key={p._id} style={[styles.card, { width: cardW }]}>
              <Pressable onPress={() => router.push(`/product/${p._id}`)}>
                <Image source={{ uri: productImage(p) }} style={[styles.cardImg, compact && { height: 130 }]} contentFit="cover" />
              </Pressable>
              <View style={{ padding: 14 }}>
                <Text style={styles.name} numberOfLines={1}>{p.name}</Text>
                <Stars1 rating={p.rating} />
                <View style={styles.priceRow}>
                  <Text style={styles.price}>{formatPrice(p.price)}</Text>
                  <Pressable onPress={() => add(p)} disabled={!p.stock} style={[styles.cartBtn, !p.stock && { opacity: 0.4 }]}>
                    <Ionicons name={addedId === p._id ? 'checkmark' : 'cart-outline'} size={16} color="#93c5fd" />
                  </Pressable>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

// « Vus récemment » — vignettes 128px défilantes.
export const RecentlyViewed = ({ exclude, refreshKey }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const ids = useRecentlyViewed(refreshKey).filter((id) => id !== exclude);
  const [products, setProducts] = useState([]);
  const idsKey = ids.join(',');

  useEffect(() => {
    if (ids.length === 0) {
      setProducts([]);
      return undefined;
    }
    let cancelled = false;
    Promise.all(ids.slice(0, 6).map((id) => fetchProductById(id).catch(() => null))).then((r) => {
      if (!cancelled) setProducts(r.filter(Boolean));
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  if (products.length === 0) return null;

  return (
    <View style={styles.block}>
      <View style={styles.head}>
        <Ionicons name="time-outline" size={20} color="#9ca3af" />
        <Text style={[styles.h2, { fontSize: 20 }]}>{t('sections.recent')}</Text>
      </View>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={products}
        keyExtractor={(p) => p._id}
        contentContainerStyle={{ gap: 16 }}
        renderItem={({ item: p }) => (
          <Pressable style={{ width: 128 }} onPress={() => router.push(`/product/${p._id}`)}>
            <Image source={{ uri: productImage(p) }} style={styles.thumb} contentFit="cover" />
            <Text style={{ color: '#9ca3af', fontSize: 12, marginTop: 8 }} numberOfLines={1}>{p.name}</Text>
            <Text style={{ color: '#c084fc', fontWeight: '700', fontSize: 14 }}>{formatPrice(p.price)}</Text>
          </Pressable>
        )}
      />
    </View>
  );
};

// Bouton flottant « ⚡ » (retour en haut), comme dans le Footer du site.
export const FloatingBolt = ({ onPress }) => (
  <Pressable onPress={onPress} style={styles.bolt}>
    <LinearGradient colors={GRADIENT_BTN} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.boltInner}>
      <Ionicons name="flash-outline" size={26} color="#fff" />
    </LinearGradient>
  </Pressable>
);

const styles = StyleSheet.create({
  block: { paddingTop: 28, paddingBottom: 8, borderTopWidth: 1, borderTopColor: '#1f2937', marginTop: 24 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 },
  h2: { color: '#fff', fontSize: 24, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
  card: { backgroundColor: 'rgba(17,24,39,0.8)', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#1f2937' },
  cardImg: { width: '100%', height: 150, backgroundColor: colors.card2 },
  name: { color: '#fff', fontSize: 14, fontWeight: '500', marginBottom: 6 },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  price: { color: '#c084fc', fontWeight: '700', fontSize: 14 },
  cartBtn: { padding: 8, backgroundColor: 'rgba(37,99,235,0.2)', borderRadius: 8 },
  thumb: { width: 128, height: 128, borderRadius: 12, backgroundColor: '#111827', borderWidth: 1, borderColor: '#1f2937' },
  bolt: { position: 'absolute', right: 20, bottom: 20, shadowColor: '#3b82f6', shadowOpacity: 0.5, shadowRadius: 12, elevation: 8 },
  boltInner: { padding: 12, borderRadius: 30, borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)' },
});
