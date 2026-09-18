import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ProductCard from '../../components/ProductCard';
import Footer from '../../components/Footer';
import { Container, cellWidth, useLayout } from '../../components/Layout';
import { Chip, Empty, ErrorBox, Loader } from '../../components/ui';
import { errorMessage } from '../../lib/api';
import { fetchProducts } from '../../lib/services';
import { colors } from '../../lib/theme';

const CATEGORIES = ['Football', 'Basketball', 'Natation', 'Musculation', 'Running', 'Cyclisme', 'Accessoires', 'Vêtements'];
const SORTS = [
  { key: 'newest', label: 'Nouveautés' },
  { key: 'price-asc', label: 'Prix ↑' },
  { key: 'price-desc', label: 'Prix ↓' },
  { key: 'rating', label: 'Mieux notés' },
  { key: 'bestselling', label: 'Populaires' },
];
const LIMIT = 12;

export default function Shop() {
  const params = useLocalSearchParams();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(params.category || '');
  const [onSale, setOnSale] = useState(params.onSale === 'true');
  const [sort, setSort] = useState('newest');
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const requestId = useRef(0);
  const { gridCols, contentWidth } = useLayout();
  const cardW = cellWidth(contentWidth, gridCols, 24);

  // Les paramètres d'URL (depuis l'accueil) pilotent les filtres.
  useEffect(() => {
    setCategory(params.category || '');
    setOnSale(params.onSale === 'true');
  }, [params.category, params.onSale]);

  // Recherche avec debounce.
  useEffect(() => {
    const id = setTimeout(() => setQuery(search.trim()), 400);
    return () => clearTimeout(id);
  }, [search]);

  const load = useCallback(
    async (pageToLoad) => {
      const id = ++requestId.current;
      pageToLoad === 1 ? setLoading(true) : setLoadingMore(true);
      try {
        setError('');
        const data = await fetchProducts({
          search: query, category, sort, page: pageToLoad, limit: LIMIT, onSale: onSale ? 'true' : undefined,
        });
        if (id !== requestId.current) return; // réponse obsolète
        setProducts((prev) => (pageToLoad === 1 ? data.products : [...prev, ...data.products]));
        setPage(pageToLoad);
        setTotalPages(data.totalPages || 1);
      } catch (e) {
        if (id === requestId.current) setError(errorMessage(e, 'Impossible de charger les produits'));
      } finally {
        if (id === requestId.current) { setLoading(false); setLoadingMore(false); }
      }
    },
    [query, category, sort, onSale]
  );

  useEffect(() => { load(1); }, [load]);

  const header = (
    <View style={{ paddingBottom: 8 }}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un produit..."
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
          returnKeyType="search"
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
        <Chip label="Tout" active={!category && !onSale} onPress={() => { setCategory(''); setOnSale(false); }} />
        <Chip label="🔥 Promos" active={onSale} onPress={() => setOnSale((v) => !v)} />
        {CATEGORIES.map((c) => (
          <Chip key={c} label={c} active={category === c} onPress={() => setCategory(category === c ? '' : c)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {SORTS.map((s) => (
          <Chip key={s.key} label={s.label} active={sort === s.key} onPress={() => setSort(s.key)} />
        ))}
      </ScrollView>
      <ErrorBox message={error} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        key={gridCols}
        data={products}
        numColumns={gridCols}
        keyExtractor={(p) => p._id || p.id}
        ListHeaderComponent={<Container style={{ paddingTop: 24 }}>{header}</Container>}
        columnWrapperStyle={gridCols > 1 ? { gap: 24, width: '100%', maxWidth: 1280, alignSelf: 'center', paddingHorizontal: 24 } : undefined}
        contentContainerStyle={{ gap: 24 }}
        renderItem={({ item }) => (
          <View style={gridCols === 1 ? { paddingHorizontal: 16 } : { width: cardW }}>
            <ProductCard product={item} width={gridCols === 1 ? undefined : cardW} />
          </View>
        )}
        onEndReachedThreshold={0.4}
        onEndReached={() => { if (!loading && !loadingMore && page < totalPages) load(page + 1); }}
        ListEmptyComponent={loading ? <Loader /> : <Empty emoji="🔍" title="Aucun produit trouvé" subtitle="Essayez d'autres filtres" />}
        ListFooterComponent={<View style={{ marginTop: 16 }}>{loadingMore ? <Text style={{ color: colors.muted, textAlign: 'center', padding: 12 }}>Chargement…</Text> : null}<Footer /></View>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, marginBottom: 12,
  },
  searchInput: { flex: 1, color: colors.text, paddingVertical: 12, paddingHorizontal: 8 },
});
