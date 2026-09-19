import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useShop } from '../../context/ShopContext';
import Footer from '../../components/Footer';
import { Container, cellWidth, useLayout, useMeasuredWidth } from '../../components/Layout';
import { productImage } from '../../components/ProductCard';
import { fetchProducts } from '../../lib/services';

const CATEGORY_CONFIG = {
  Football: { title: 'Football', description: 'Équipements et accessoires de football professionnels', gradient: ['#16a34a', '#166534'], icon: '⚽', subcategories: ['Ballons', 'Chaussures', 'Équipement gardien', 'Vêtements', 'Accessoires'] },
  Basketball: { title: 'Basketball', description: 'Matériel de basketball et équipements de jeu', gradient: ['#f97316', '#c2410c'], icon: '🏀', subcategories: ['Ballons', 'Chaussures', 'Équipements terrain', 'Vêtements', 'Accessoires'] },
  Natation: { title: 'Natation', description: 'Équipements de natation et accessoires aquatiques', gradient: ['#38bdf8', '#0284c7'], icon: '🏊', subcategories: ['Lunettes', 'Combinaisons', 'Bonnets', 'Palmes', 'Accessoires'] },
  Musculation: { title: 'Musculation & Gym', description: 'Matériel de musculation et fitness professionnel', gradient: ['#1f2937', '#000000'], icon: '🏋️', subcategories: ['Haltères', 'Barre de musculation', 'Banc de musculation', 'Machines', 'Accessoires'] },
  Running: { title: 'Running', description: 'Tout pour la course à pied, du footing au marathon', gradient: ['#ef4444', '#be123c'], icon: '🏃', subcategories: ['Chaussures', 'Vêtements', 'Montres GPS', 'Accessoires'] },
  Cyclisme: { title: 'Cyclisme', description: 'Vélos, équipements et accessoires cyclistes', gradient: ['#eab308', '#b45309'], icon: '🚴', subcategories: ['Vélos', 'Casques', 'Vêtements', 'Accessoires'] },
};

const SORTS = [
  ['', 'shop.sortRelevance'], ['price-asc', 'shop.sortPriceAsc'], ['price-desc', 'shop.sortPriceDesc'],
  ['rating', 'shop.sortRating'], ['newest', 'shop.sortNewest'], ['bestselling', 'shop.sortBestselling'],
];

const dt = (n) => `${Number(n || 0).toLocaleString('en-US')} DT`;

const Card = ({ product, width, onAdd }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const stock = product.stock || 0;
  return (
    <View style={[styles.card, { width }]}>
      <Pressable onPress={() => router.push(`/product/${product._id}`)}>
        <Image source={{ uri: productImage(product) }} style={{ width: '100%', height: 192 }} contentFit="cover" />
        {product.isFeatured && (
          <View style={[styles.pill, { left: 12, backgroundColor: '#ef4444' }]}><Text style={styles.pillText}>{t('catp.popularBadge')}</Text></View>
        )}
        <View style={[styles.pill, { right: 12, backgroundColor: stock > 0 ? '#22c55e' : '#ef4444' }]}>
          <Text style={styles.pillText}>{stock > 0 ? t('catp.inStockBadge') : t('catp.soldOutBadge')}</Text>
        </View>
      </Pressable>
      <View style={{ padding: 20 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700', flex: 1 }} numberOfLines={1}>{product.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 8 }}>
            <Ionicons name="star" size={14} color="#eab308" />
            <Text style={{ color: '#d1d5db', fontSize: 14 }}>{(product.rating || 0).toFixed(1)}</Text>
          </View>
        </View>
        <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700', marginBottom: 16 }}>{dt(product.price)}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable disabled={stock === 0} onPress={() => onAdd(product)} style={{ flex: 1 }}>
            {stock === 0 ? (
              <View style={[styles.btn, { backgroundColor: '#374151' }]}>
                <Ionicons name="cart-outline" size={16} color="#6b7280" />
                <Text style={[styles.btnText, { color: '#6b7280' }]}>{t('promo.add')}</Text>
              </View>
            ) : (
              <LinearGradient colors={['#3b82f6', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btn}>
                <Ionicons name="cart-outline" size={16} color="#fff" />
                <Text style={styles.btnText}>{t('promo.add')}</Text>
              </LinearGradient>
            )}
          </Pressable>
          <Pressable onPress={() => router.push(`/product/${product._id}`)} style={styles.view}>
            <Text style={{ color: '#d1d5db', fontSize: 14 }}>{t('promo.view')}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const Row = ({ title, icon, products, width, gridW, onAdd, emptyText, cols }) => (
  <View style={{ marginBottom: 48 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 24 }}>
      <Ionicons name={icon} size={24} color="#fff" />
      <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{title}</Text>
    </View>
    {products.length > 0 ? (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
        {products.map((p) => <Card key={p._id} product={p} width={width} onAdd={onAdd} />)}
      </View>
    ) : (
      <Text style={{ color: '#9ca3af', fontStyle: 'italic' }}>{emptyText}</Text>
    )}
  </View>
);

export default function CategoryPage() {
  const { t } = useTranslation();
  const { name } = useLocalSearchParams();
  const router = useRouter();
  const { addToCart } = useShop();
  const { isWide, isMedium, width } = useLayout();
  const [gridW, onGridLayout] = useMeasuredWidth(Math.max(0, Math.min(width, 1280) - 48 - 20));
  const baseConfig = CATEGORY_CONFIG[name] || CATEGORY_CONFIG.Musculation;
  const catKey = CATEGORY_CONFIG[name] ? name : 'Musculation';
  const config = { ...baseConfig, title: t(`cat.${catKey}.title`), description: t(`cat.${catKey}.desc`) };

  const [loading, setLoading] = useState(true);
  const [popular, setPopular] = useState([]);
  const [newest, setNewest] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [total, setTotal] = useState(0);
  const [subcategory, setSubcategory] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, n, f] = await Promise.all([
        fetchProducts({ category: name, sort: 'rating', limit: 4 }),
        fetchProducts({ category: name, sort: 'newest', limit: 4 }),
        fetchProducts({ category: name, subcategory: subcategory || undefined, sort: sortBy || undefined, inStock: inStockOnly ? 'true' : undefined, limit: 24 }),
      ]);
      setPopular(p.products || []);
      setNewest(n.products || []);
      setFiltered(f.products || []);
      setTotal(f.total || 0);
    } catch {
      setNotice(t('shop.loadError'));
    } finally {
      setLoading(false);
    }
  }, [name, subcategory, sortBy, inStockOnly]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = (product) => {
    if (!product.stock) return;
    addToCart({ id: product._id, name: product.name, price: product.price, image: productImage(product), category: product.category, brand: product.brand }, 1);
    setNotice(t('promo.addedToCart', { name: product.name }));
    setTimeout(() => setNotice(''), 2500);
  };

  const reset = () => { setSubcategory(''); setSortBy(''); setInStockOnly(false); };
  const cols = isWide ? 4 : 2;
  const cw = cellWidth(gridW, cols, 20);
  const chip = (label, active, onPress, key) => (
    <Pressable key={key || label} onPress={onPress} style={[styles.chip, active && { backgroundColor: '#2563eb' }]}>
      <Text style={{ color: active ? '#fff' : '#d1d5db', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );

  return (
    <ScrollView style={{ backgroundColor: '#111827' }}>
      <LinearGradient colors={config.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingVertical: 64 }}>
        <Container>
          <Pressable onPress={() => router.navigate('/')} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 24 }}>
            <Ionicons name="arrow-back" size={20} color="rgba(255,255,255,0.8)" />
            <Text style={{ color: 'rgba(255,255,255,0.8)' }}>{t('catp.backHome')}</Text>
          </Pressable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 }}>
            <Text style={{ fontSize: 36 }}>{config.icon}</Text>
            <Text style={{ color: '#fff', fontSize: isMedium ? 48 : 34, fontWeight: '700', flexShrink: 1 }}>{config.title}</Text>
          </View>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 18, maxWidth: 672, marginBottom: 24 }}>{config.description}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
            <View style={styles.stat}><Text style={{ color: '#fff' }}>{t('catp.count', { count: total })}</Text></View>
            <View style={styles.stat}><Ionicons name="car-outline" size={16} color="#fff" /><Text style={{ color: '#fff' }}>{t('catp.freeDelivery')}</Text></View>
            <View style={styles.stat}><Ionicons name="shield-outline" size={16} color="#fff" /><Text style={{ color: '#fff' }}>{t('catp.quality')}</Text></View>
          </View>
        </Container>
      </LinearGradient>

      <Container style={{ paddingVertical: 48 }}>
        {notice ? <View style={styles.notice}><Text style={{ color: '#4ade80' }}>{notice}</Text></View> : null}
        {loading ? (
          <View style={{ height: 256, alignItems: 'center', justifyContent: 'center' }}><View style={styles.spinner} /></View>
        ) : (
          <View onLayout={onGridLayout}>
            <Row title={t('catp.popular')} icon="star-outline" products={popular} width={cw} onAdd={handleAdd} emptyText={t('catp.noPopular')} />
            <Row title={t('catp.news')} icon="sparkles-outline" products={newest} width={cw} onAdd={handleAdd} emptyText={t('catp.noNews')} />

            {/* Filtres */}
            <View style={styles.filters}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Ionicons name="filter-outline" size={20} color="#fff" />
                  <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>{t('catp.allProducts', { title: config.title })}</Text>
                </View>
                <Pressable onPress={reset}><Text style={{ color: '#60a5fa', fontSize: 14 }}>{t('shop.reset')}</Text></Pressable>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                {chip(t('catp.all'), !subcategory, () => setSubcategory(''))}
                {config.subcategories.map((s) => chip(t(`subcat.${s}`, { defaultValue: s }), subcategory === s, () => setSubcategory(s), s))}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                <Pressable onPress={() => setSortOpen(true)} style={styles.select}>
                  <Text style={{ color: '#fff', fontSize: 14 }}>{t((SORTS.find(([v]) => v === sortBy) || SORTS[0])[1])}</Text>
                  <Ionicons name="chevron-down" size={14} color="#9ca3af" />
                </Pressable>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Switch value={inStockOnly} onValueChange={setInStockOnly} trackColor={{ true: '#2563eb', false: '#374151' }} />
                  <Text style={{ color: '#d1d5db', fontSize: 14 }}>{t('catp.inStockOnly')}</Text>
                </View>
              </View>
            </View>

            {filtered.length > 0 ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginBottom: 48 }}>
                {filtered.map((p) => <Card key={p._id} product={p} width={cw} onAdd={handleAdd} />)}
              </View>
            ) : (
              <View style={styles.empty}>
                <Ionicons name="cube-outline" size={40} color="#9ca3af" style={{ marginBottom: 16 }} />
                <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 8 }}>{t('catp.noProducts')}</Text>
                <Text style={{ color: '#d1d5db', marginBottom: 24, textAlign: 'center' }}>{t('catp.tryFilters')}</Text>
                <Pressable onPress={() => router.navigate('/shop')}>
                  <LinearGradient colors={['#3b82f6', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 24, paddingVertical: 13, borderRadius: 12 }}>
                    <Text style={{ color: '#fff', fontWeight: '600' }}>{t('catp.viewAll')}</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            )}

            {popular.length > 0 && (
              <Row title={t('pd.completeGear')} icon="trending-up-outline" products={[...popular].reverse()} width={cw} onAdd={handleAdd} emptyText="" />
            )}
          </View>
        )}
      </Container>
      <Footer />

      <Modal visible={sortOpen} transparent animationType="fade" onRequestClose={() => setSortOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setSortOpen(false)}>
          <View style={styles.sortBox}>
            {SORTS.map(([v, label]) => (
              <Pressable key={v || 'rel'} onPress={() => { setSortBy(v); setSortOpen(false); }} style={{ paddingHorizontal: 20, paddingVertical: 14 }}>
                <Text style={{ color: v === sortBy ? '#60a5fa' : '#fff', fontSize: 16 }}>{t(label)}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  stat: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8 },
  card: { backgroundColor: '#1f2937', borderRadius: 16, overflow: 'hidden' },
  pill: { position: 'absolute', top: 12, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14 },
  pillText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 11, borderRadius: 12 },
  btnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  view: { paddingHorizontal: 16, justifyContent: 'center', borderWidth: 1, borderColor: '#4b5563', borderRadius: 12 },
  filters: { backgroundColor: '#1f2937', borderRadius: 16, padding: 24, marginBottom: 32 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#374151' },
  select: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 9, borderWidth: 1, borderColor: '#4b5563', borderRadius: 8, backgroundColor: '#374151' },
  empty: { backgroundColor: '#1f2937', borderRadius: 16, padding: 48, alignItems: 'center', marginBottom: 48 },
  spinner: { width: 64, height: 64, borderRadius: 32, borderWidth: 4, borderColor: '#3b82f6', borderTopColor: 'transparent' },
  notice: { alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 10, backgroundColor: 'rgba(34,197,94,0.1)', borderWidth: 1, borderColor: 'rgba(34,197,94,0.3)', borderRadius: 12, marginBottom: 24 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  sortBox: { backgroundColor: '#111827', borderRadius: 16, borderWidth: 1, borderColor: '#1f2937', width: '100%', maxWidth: 360, paddingVertical: 8 },
});
