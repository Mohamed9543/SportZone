import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import ProductCard from '../../components/ProductCard';
import { ErrorBox, Loader } from '../../components/ui';
import { errorMessage } from '../../lib/api';
import { fetchFeaturedProducts, fetchProducts } from '../../lib/services';
import { colors } from '../../lib/theme';

const CATEGORIES = [
  { name: 'Football', emoji: '⚽' },
  { name: 'Basketball', emoji: '🏀' },
  { name: 'Natation', emoji: '🏊' },
  { name: 'Musculation', emoji: '🏋️' },
  { name: 'Running', emoji: '🏃' },
  { name: 'Cyclisme', emoji: '🚴' },
];

const Section = ({ title, onMore, children }) => (
  <View style={{ marginTop: 24 }}>
    <View style={styles.sectionHead}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {onMore ? <Pressable onPress={onMore}><Text style={{ color: colors.primary }}>Voir tout</Text></Pressable> : null}
    </View>
    {children}
  </View>
);

const HList = ({ products }) => (
  <FlatList
    horizontal
    showsHorizontalScrollIndicator={false}
    data={products}
    keyExtractor={(p) => p._id || p.id}
    contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
    renderItem={({ item }) => <ProductCard product={item} width={160} />}
  />
);

export default function Home() {
  const router = useRouter();
  const { t } = useTranslation();
  const [featured, setFeatured] = useState([]);
  const [sale, setSale] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const [f, s] = await Promise.all([fetchFeaturedProducts(), fetchProducts({ onSale: 'true', limit: 10 })]);
      setFeatured(f || []);
      setSale(s.products || []);
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger les produits'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return <Loader />;

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor="#fff" />}
    >
      <LinearGradient colors={['#1e3a8a', '#6d28d9']} style={styles.hero}>
        <Image source={require('../../assets/logo.png')} style={{ width: 56, height: 56, marginBottom: 10 }} contentFit="contain" />
        <Text style={styles.heroTitle}>{t('home.heroTitle', { defaultValue: 'Excellence Sportive' })}</Text>
        <Text style={styles.heroSub}>Équipements de haute performance pour tous les sports</Text>
        <Pressable style={styles.heroBtn} onPress={() => router.push('/shop')}>
          <Text style={{ color: '#1e3a8a', fontWeight: '700' }}>{t('nav.shop')}</Text>
        </Pressable>
      </LinearGradient>

      <ErrorBox message={error} />

      <Section title="Catégories">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
          {CATEGORIES.map((c) => (
            <Pressable key={c.name} style={styles.cat} onPress={() => router.push({ pathname: '/shop', params: { category: c.name } })}>
              <Text style={{ fontSize: 28 }}>{c.emoji}</Text>
              <Text style={styles.catText}>{c.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </Section>

      {featured.length > 0 && (
        <Section title="Produits vedettes" onMore={() => router.push('/shop')}>
          <HList products={featured} />
        </Section>
      )}
      {sale.length > 0 && (
        <Section title="Promotions 🔥" onMore={() => router.push({ pathname: '/shop', params: { onSale: 'true' } })}>
          <HList products={sale} />
        </Section>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { margin: 16, borderRadius: 20, padding: 22, alignItems: 'flex-start' },
  heroTitle: { color: '#fff', fontSize: 26, fontWeight: '800' },
  heroSub: { color: '#dbeafe', marginTop: 6, marginBottom: 16 },
  heroBtn: { backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 24 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 12 },
  sectionTitle: { color: colors.text, fontSize: 19, fontWeight: '700' },
  cat: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center', minWidth: 96 },
  catText: { color: colors.text, marginTop: 6, fontSize: 12, fontWeight: '600' },
});
