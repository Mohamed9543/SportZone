import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { dataLabel } from '../../lib/labels';
import { useShop } from '../../context/ShopContext';
import Footer from '../../components/Footer';
import { Container, GradientText, cellWidth, useLayout, useMeasuredWidth } from '../../components/Layout';
import { productImage } from '../../components/ProductCard';
import { ErrorBox } from '../../components/ui';
import { errorMessage } from '../../lib/api';
import { fetchProducts } from '../../lib/services';

const CATEGORIES = ['Toutes', 'Musculation', 'Football', 'Basketball', 'Natation'];
const PAGE_SIZE = 12;
const dt = (n) => `${Number(n || 0).toLocaleString('en-US')} DT`;

const Stars = ({ rating }) => (
  <View style={{ flexDirection: 'row', gap: 4 }}>
    {[0, 1, 2, 3, 4].map((i) => (
      <Ionicons key={i} name="star" size={16} color={i < Math.floor(rating) ? '#facc15' : '#4b5563'} />
    ))}
  </View>
);

// Carte de la page Boutique (différente de celle de l'accueil) : catégorie sur l'image, sous-catégorie, boutons Voir / Panier.
const ShopCard = ({ p, width, t, onAdd }) => {
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const stock = p.stock ?? 0;
  return (
    <View style={[styles.card, { width }]}>
      <Pressable onPress={() => router.push(`/product/${p._id}`)}>
        <LinearGradient colors={['#1f2937', '#000']} style={{ height: 256 }}>
          <Image source={{ uri: productImage(p) }} style={{ width: '100%', height: '100%', opacity: 0.85 }} contentFit="cover" transition={150} />
        </LinearGradient>
        {p.isFeatured && (
          <LinearGradient colors={['#eab308', '#f97316']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.popular}>
            <Text style={{ color: '#000', fontSize: 12, fontWeight: '700' }}>⭐ {t('shop.popular')}</Text>
          </LinearGradient>
        )}
        <View style={styles.catTag}><Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{dataLabel(t, p.category)}</Text></View>
      </Pressable>

      <View style={{ padding: 20, gap: 12 }}>
        <Text style={{ color: '#c084fc', fontSize: 12, fontWeight: '500' }}>{dataLabel(t, p.subcategory)}</Text>
        <Text style={styles.name} numberOfLines={1}>{p.name}</Text>
        <Text style={{ color: '#9ca3af', fontSize: 14, minHeight: 20 }} numberOfLines={2}>{p.shortDescription}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Stars rating={p.rating || 0} />
          <Text style={{ color: '#6b7280', fontSize: 12 }}>{(p.rating || 0).toFixed(1)} ({p.reviewsCount || 0})</Text>
        </View>

        <View style={{ paddingTop: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{dt(p.price)}</Text>
            {p.compareAtPrice > p.price ? <Text style={{ color: '#6b7280', textDecorationLine: 'line-through', fontSize: 14 }}>{dt(p.compareAtPrice)}</Text> : null}
          </View>
          {stock > 0 ? (
            <Text style={{ fontSize: 12, color: stock <= 5 ? '#fb923c' : '#4ade80' }}>
              {stock <= 5 ? t('shop.lowStock', { count: stock }) : t('shop.inStock', { count: stock })}
            </Text>
          ) : (
            <Text style={{ fontSize: 12, color: '#f87171' }}>{t('shop.outOfStock')}</Text>
          )}
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable style={{ flex: 1 }} onPress={() => router.push(`/product/${p._id}`)}>
            <LinearGradient colors={['#2563eb', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btn}>
              <Ionicons name="eye-outline" size={16} color="#fff" />
              <Text style={styles.btnText}>{t('shop.view')}</Text>
            </LinearGradient>
          </Pressable>
          <Pressable
            disabled={stock === 0}
            onPress={() => { onAdd(p); setAdded(true); setTimeout(() => setAdded(false), 1200); }}
            style={[styles.btn, styles.btnGhost, { flex: 1 }, stock === 0 && { opacity: 0.5 }]}
          >
            <Ionicons name={added ? 'checkmark' : 'cart-outline'} size={16} color="#fff" />
            <Text style={styles.btnText}>{t('shop.addToCart')}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default function Shop() {
  const { t } = useTranslation();
  const params = useLocalSearchParams();
  const { addToCart } = useShop();
  const { isMedium, gridCols } = useLayout();
  const [gridW, onGridLayout] = useMeasuredWidth(Math.max(0, Math.min(useLayout().width, 1280) - 48 - 20));
  const scrollRef = useRef(null);

  const SORT_OPTIONS = [
    { value: '', label: t('shop.sortRelevance') },
    { value: 'price-asc', label: t('shop.sortPriceAsc') },
    { value: 'price-desc', label: t('shop.sortPriceDesc') },
    { value: 'newest', label: t('shop.sortNewest') },
    { value: 'bestselling', label: t('shop.sortBestselling') },
    { value: 'rating', label: t('shop.sortRating') },
  ];

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(params.category || 'Toutes');
  const [onSale, setOnSale] = useState(params.onSale === 'true');
  const [brand, setBrand] = useState('');
  const [maxPrice, setMaxPrice] = useState(5000);
  const [minRating, setMinRating] = useState(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [knownBrands, setKnownBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  // Les paramètres venant de l'accueil / de la Navbar pilotent les filtres.
  useEffect(() => {
    setCategory(params.category || 'Toutes');
    setOnSale(params.onSale === 'true');
    setPage(1);
  }, [params.category, params.onSale]);

  useEffect(() => {
    const id = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 400);
    return () => clearTimeout(id);
  }, [searchInput]);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    try {
      setError('');
      const data = await fetchProducts({
        search,
        category: category !== 'Toutes' ? category : undefined,
        brand: brand || undefined,
        maxPrice: maxPrice < 5000 ? maxPrice : undefined,
        minRating: minRating || undefined,
        inStock: inStockOnly ? 'true' : undefined,
        onSale: onSale ? 'true' : undefined,
        sort: sort || undefined,
        page,
        limit: PAGE_SIZE,
      });
      if (id !== requestId.current) return;
      setProducts(data.products || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
      setKnownBrands((prev) => Array.from(new Set([...prev, ...(data.products || []).map((p) => p.brand).filter(Boolean)])).sort());
    } catch (e) {
      if (id !== requestId.current) return;
      setError(errorMessage(e, t('shop.loadError')));
      setProducts([]);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [search, category, brand, maxPrice, minRating, inStockOnly, onSale, sort, page, t]);

  useEffect(() => { load(); }, [load]);

  const resetFilters = () => {
    setCategory('Toutes'); setBrand(''); setMaxPrice(5000); setMinRating(null); setInStockOnly(false); setOnSale(false); setPage(1);
  };

  const handleAdd = (p) => addToCart({ id: p._id, name: p.name, price: p.price, image: productImage(p), category: p.category, brand: p.brand }, 1);
  const cardW = gridW ? cellWidth(gridW, gridCols, 24) : 0;
  const currentSort = SORT_OPTIONS.find((o) => o.value === sort) || SORT_OPTIONS[0];
  const cats = category !== 'Toutes' && !CATEGORIES.includes(category) ? [...CATEGORIES, category] : CATEGORIES;

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <ScrollView ref={scrollRef}>
        <Container style={{ paddingVertical: 48 }}>
          {/* En-tête */}
          <View style={[{ marginBottom: 32, gap: 24 }, isMedium && { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
            <View>
              <GradientText colors={['#60a5fa', '#a855f7']} style={styles.title}>{t('shop.title')}</GradientText>
              <Text style={{ color: '#9ca3af', marginTop: 8 }}>{t('shop.productsAvailable', { count: total })}</Text>
            </View>

            <View style={[{ gap: 12 }, isMedium && { flexDirection: 'row', alignItems: 'center', gap: 16 }]}>
              <View style={[styles.search, isMedium && { width: 288 }]}>
                <Ionicons name="search" size={20} color="#6b7280" />
                <TextInput
                  value={searchInput}
                  onChangeText={setSearchInput}
                  placeholder={t('shop.searchPlaceholder')}
                  placeholderTextColor="#6b7280"
                  style={styles.searchInput}
                />
              </View>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Pressable onPress={() => setSortOpen(true)} style={[styles.pill, { flex: isMedium ? 0 : 1 }]}>
                  <Text style={{ color: '#fff' }} numberOfLines={1}>{currentSort.label}</Text>
                  <Ionicons name="chevron-down" size={16} color="#9ca3af" />
                </Pressable>
                <Pressable onPress={() => setDrawerOpen(true)} style={[styles.pill, { borderColor: 'rgba(59,130,246,0.3)', paddingHorizontal: 22 }]}>
                  <Ionicons name="filter-outline" size={20} color="#fff" />
                  {isMedium && <Text style={{ color: '#fff', fontWeight: '500' }}>{t('shop.filters')}</Text>}
                </Pressable>
              </View>
            </View>
          </View>

          <ErrorBox message={error} />

          {loading ? (
            <View style={{ alignItems: 'center', paddingVertical: 120 }}>
              <View style={styles.spinner} />
              <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700', marginTop: 20 }}>{t('shop.loading')}</Text>
            </View>
          ) : products.length > 0 ? (
            <>
              <View onLayout={onGridLayout} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 24, width: '100%' }}>
                {products.map((p) => <ShopCard key={p._id} p={p} width={cardW} t={t} onAdd={handleAdd} />)}
              </View>
              {totalPages > 1 && (
                <View style={styles.pager}>
                  <Pressable disabled={page === 1} onPress={() => { setPage((n) => Math.max(1, n - 1)); scrollRef.current?.scrollTo({ y: 0 }); }} style={[styles.pagerBtn, page === 1 && { opacity: 0.4 }]}>
                    <Text style={{ color: '#fff' }}>{t('shop.previous')}</Text>
                  </Pressable>
                  <Text style={{ color: '#9ca3af', paddingHorizontal: 12 }}>{t('shop.pageOf', { page, total: totalPages })}</Text>
                  <Pressable disabled={page === totalPages} onPress={() => { setPage((n) => Math.min(totalPages, n + 1)); scrollRef.current?.scrollTo({ y: 0 }); }} style={[styles.pagerBtn, page === totalPages && { opacity: 0.4 }]}>
                    <Text style={{ color: '#fff' }}>{t('shop.next')}</Text>
                  </Pressable>
                </View>
              )}
            </>
          ) : (
            <View style={{ alignItems: 'center', paddingVertical: 80 }}>
              <Text style={{ color: '#d1d5db', fontSize: 24, marginBottom: 16 }}>{t('shop.noResults')}</Text>
              <Pressable onPress={resetFilters}>
                <LinearGradient colors={['#2563eb', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 32, paddingVertical: 13, borderRadius: 12 }}>
                  <Text style={{ color: '#fff', fontWeight: '500' }}>{t('shop.resetFilters')}</Text>
                </LinearGradient>
              </Pressable>
            </View>
          )}
        </Container>
        <Footer />
      </ScrollView>

      {/* Tri */}
      <Modal visible={sortOpen} transparent animationType="fade" onRequestClose={() => setSortOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setSortOpen(false)}>
          <View style={styles.sortBox}>
            {SORT_OPTIONS.map((o) => (
              <Pressable key={o.value} onPress={() => { setSort(o.value); setPage(1); setSortOpen(false); }} style={styles.sortItem}>
                <Text style={{ color: o.value === sort ? '#60a5fa' : '#fff', fontSize: 16 }}>{o.label}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Filtres (tiroir à droite) */}
      <Modal visible={drawerOpen} transparent animationType="fade" onRequestClose={() => setDrawerOpen(false)}>
        <View style={{ flex: 1, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.7)' }}>
          <Pressable style={{ flex: 1 }} onPress={() => setDrawerOpen(false)} />
          <View style={styles.drawer}>
            <ScrollView contentContainerStyle={{ padding: 24 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{t('shop.filtersTitle')}</Text>
                <Pressable onPress={() => setDrawerOpen(false)} hitSlop={10}><Ionicons name="close" size={26} color="#fff" /></Pressable>
              </View>

              <Text style={styles.dh}>{t('shop.sport')}</Text>
              <View style={styles.chips}>
                {cats.map((c) => (
                  <Pressable key={c} onPress={() => { setCategory(c); setPage(1); }} style={[styles.chip, category === c && { backgroundColor: '#2563eb' }]}>
                    <Text style={{ color: '#fff' }}>{CATEGORIES.includes(c) ? t(`shop.categories.${c}`) : c}</Text>
                  </Pressable>
                ))}
              </View>

              {knownBrands.length > 0 && (
                <>
                  <Text style={styles.dh}>{t('shop.brand')}</Text>
                  <View style={styles.chips}>
                    {['', ...knownBrands].map((b) => (
                      <Pressable key={b || 'all'} onPress={() => { setBrand(b); setPage(1); }} style={[styles.chip, brand === b && { backgroundColor: '#2563eb' }]}>
                        <Text style={{ color: '#fff' }}>{b || t('shop.allBrands')}</Text>
                      </Pressable>
                    ))}
                  </View>
                </>
              )}

              <Text style={styles.dh}>{t('shop.priceRange', { min: 0, max: maxPrice })}</Text>
              <Slider
                minimumValue={0}
                maximumValue={5000}
                step={10}
                value={maxPrice}
                onValueChange={setMaxPrice}
                onSlidingComplete={() => setPage(1)}
                minimumTrackTintColor="#3b82f6"
                maximumTrackTintColor="#374151"
                thumbTintColor="#3b82f6"
              />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 }}>
                <Text style={{ color: '#9ca3af', fontSize: 14 }}>0 DT</Text>
                <Text style={{ color: '#9ca3af', fontSize: 14 }}>5000 DT</Text>
              </View>

              <Text style={styles.dh}>{t('shop.minRating')}</Text>
              <View style={[styles.chips, { marginBottom: 32 }]}>
                {[4, 3, 2, 1].map((r) => (
                  <Pressable key={r} onPress={() => { setMinRating(minRating === r ? null : r); setPage(1); }} style={[styles.chip, { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 8 }, minRating === r && { backgroundColor: '#ca8a04' }]}>
                    <Ionicons name="star" size={16} color="#fff" />
                    <Text style={{ color: '#fff' }}>{r}+</Text>
                  </Pressable>
                ))}
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 32 }}>
                <Switch value={inStockOnly} onValueChange={(v) => { setInStockOnly(v); setPage(1); }} trackColor={{ true: '#2563eb', false: '#374151' }} />
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '500' }}>{t('shop.availableOnly')}</Text>
              </View>

              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Pressable onPress={resetFilters} style={[styles.dBtn, { backgroundColor: '#1f2937' }]}><Text style={{ color: '#fff', fontWeight: '500' }}>{t('shop.reset')}</Text></Pressable>
                <Pressable onPress={() => setDrawerOpen(false)} style={{ flex: 1 }}>
                  <LinearGradient colors={['#2563eb', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.dBtn}>
                    <Text style={{ color: '#fff', fontWeight: '500' }}>{t('shop.apply')}</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 44, fontWeight: '900' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(17,24,39,0.9)', borderWidth: 1, borderColor: 'rgba(59,130,246,0.2)', borderRadius: 30, paddingHorizontal: 18 },
  searchInput: { flex: 1, color: '#fff', paddingVertical: 12, outlineStyle: 'none' },
  pill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: 'rgba(17,24,39,0.9)', borderWidth: 1, borderColor: 'rgba(59,130,246,0.2)', borderRadius: 30, paddingHorizontal: 18, paddingVertical: 13 },
  spinner: { width: 64, height: 64, borderRadius: 32, borderWidth: 4, borderColor: '#a855f7', borderTopColor: 'transparent' },
  card: { backgroundColor: 'rgba(17,24,39,0.8)', borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(59,130,246,0.1)' },
  popular: { position: 'absolute', top: 16, left: 16, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14 },
  catTag: { position: 'absolute', bottom: 16, left: 16, backgroundColor: 'rgba(0,0,0,0.7)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14 },
  name: { color: '#fff', fontSize: 18, fontWeight: '700' },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10, borderRadius: 12 },
  btnGhost: { backgroundColor: '#1f2937', borderWidth: 1, borderColor: '#374151' },
  btnText: { color: '#fff', fontSize: 14, fontWeight: '500' },
  pager: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 48 },
  pagerBtn: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: '#111827', borderWidth: 1, borderColor: '#1f2937', borderRadius: 12 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  sortBox: { backgroundColor: '#111827', borderRadius: 16, borderWidth: 1, borderColor: '#1f2937', width: '100%', maxWidth: 360, paddingVertical: 8 },
  sortItem: { paddingHorizontal: 20, paddingVertical: 14 },
  drawer: { width: '100%', maxWidth: 448, backgroundColor: '#111827', height: '100%' },
  dh: { color: '#fff', fontSize: 18, fontWeight: '600', marginBottom: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 32 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#1f2937' },
  dBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
});
