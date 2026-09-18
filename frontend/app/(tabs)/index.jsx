import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ImageBackground, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import ProductCard from '../../components/ProductCard';
import Footer from '../../components/Footer';
import { FloatingBolt, RecentlyViewed, RecommendedProducts } from '../../components/Sections';
import { ErrorBox, Loader } from '../../components/ui';
import { errorMessage } from '../../lib/api';
import { fetchFeaturedProducts } from '../../lib/services';
import { colors } from '../../lib/theme';

const HERO_SLIDES = [
  { category: 'gym', img: require('../../assets/home/home.jpg'), overlay: ['rgba(17,24,39,0.92)', 'rgba(0,0,0,0.6)'], accent: ['#dc2626', '#f97316'] },
  { category: 'swim', img: require('../../assets/home/swim.jpg'), overlay: ['rgba(30,58,138,0.92)', 'rgba(30,64,175,0.6)'], accent: ['#06b6d4', '#2563eb'] },
  { category: 'football', img: require('../../assets/home/foot.jpg'), overlay: ['rgba(20,83,45,0.92)', 'rgba(22,101,52,0.6)'], accent: ['#22c55e', '#059669'] },
  { category: 'basketball', img: require('../../assets/home/basket.jpg'), overlay: ['rgba(124,45,18,0.92)', 'rgba(154,52,18,0.6)'], accent: ['#f97316', '#dc2626'] },
];

const SPORTS = [
  { title: 'Football', bigText: 'Legends', img: require('../../assets/category/haaland.png'), gradient: ['#166534', '#052e16'], btn: '#16a34a' },
  { title: 'Basketball', bigText: 'Kings', img: require('../../assets/category/basket.png'), gradient: ['#c2410c', '#7c2d12'], btn: '#ea580c' },
  { title: 'Natation', bigText: 'Flow', img: require('../../assets/category/swim.png'), gradient: ['#0284c7', '#075985'], btn: '#0284c7' },
  { title: 'Musculation', bigText: 'Power', img: require('../../assets/category/gym.png'), gradient: ['#000000', '#030712'], btn: '#d1d5db' },
];

const SERVICES = [
  { icon: 'car-outline', title: 'Free Shipping', description: 'Free Shipping on All Orders' },
  { icon: 'checkmark-circle-outline', title: 'Money Back Guarantee', description: '30 Days Money Back' },
  { icon: 'shield-checkmark-outline', title: 'Secure Payment', description: 'All Payments Are 100% Secure' },
  { icon: 'headset-outline', title: '24/7 Support', description: 'Dedicated Support Team' },
];

const Hero = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % HERO_SLIDES.length), 4000);
    return () => clearInterval(id);
  }, []);

  const slide = HERO_SLIDES[index];
  const k = `home.hero.${slide.category}`;

  return (
    <View style={styles.heroWrap}>
      <ImageBackground source={slide.img} style={styles.hero} imageStyle={{ borderRadius: 24 }} resizeMode="cover">
        <LinearGradient colors={slide.overlay} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.4 }} style={[StyleSheet.absoluteFill, { borderRadius: 24 }]} />
        <View style={{ padding: 22 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <LinearGradient colors={slide.accent} style={styles.heroBadge}><Text style={{ color: '#fff', fontWeight: '800' }}>S</Text></LinearGradient>
            <Text style={styles.premium}>{t('home.premiumBadge')}</Text>
          </View>
          <Text style={styles.heroSub}>{t(`${k}.subtitle`)}</Text>
          <Text style={styles.heroTitle}>{t(`${k}.title`)}</Text>
          <Text style={[styles.heroTitle, { color: '#d1d5db' }]}>{t(`${k}.title2`)}</Text>
          <Text style={styles.heroDesc}>{t(`${k}.description`)}</Text>

          <Pressable style={styles.heroBtn} onPress={() => router.navigate('/shop')}>
            <Text style={styles.heroBtnText}>{t('home.shopNow')}</Text>
            <Ionicons name="chevron-forward" size={18} color="#000" />
          </Pressable>

          <View style={{ flexDirection: 'row', gap: 22, marginTop: 22 }}>
            {[['5000+', t('home.statsAthletes')], ['Premium', t('home.statsQuality')], ['5-Year', t('home.statsWarranty')]].map(([v, l]) => (
              <View key={l}>
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>{v}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11 }}>{l}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.dots}>
          {HERO_SLIDES.map((s, i) =>
            i === index ? (
              <LinearGradient key={i} colors={slide.accent} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.dot, { width: 32 }]} />
            ) : (
              <Pressable key={i} onPress={() => setIndex(i)} style={[styles.dot, { backgroundColor: 'rgba(255,255,255,0.5)' }]} />
            )
          )}
        </View>
      </ImageBackground>
    </View>
  );
};

const Banner = () => {
  const router = useRouter();
  return (
    <View style={styles.bannerWrap}>
      <LinearGradient colors={['rgba(59,130,246,0.15)', 'rgba(168,85,247,0.15)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.banner}>
        <Text style={styles.bannerTag}>OFFRE LIMITÉE</Text>
        <Text style={styles.bannerTitle}>VENTE</Text>
        <Text style={styles.bannerTitle2}>ÉTÉ 2024</Text>
        <Text style={styles.bannerTitle3}>JUSQU'À 70% DE RÉDUCTION</Text>
        <Text style={styles.bannerText}>Préparez-vous pour la saison avec notre collection premium de sportswear</Text>
        <Text style={styles.bannerDate}>Valable jusqu'au : 31 Août 2024</Text>
        <View>
          <ImageBackground source={require('../../assets/home/home2.jpg')} style={styles.bannerImg} imageStyle={{ borderRadius: 16, borderWidth: 4, borderColor: 'rgba(255,255,255,0.2)' }}>
            <LinearGradient colors={['transparent', 'rgba(0,0,0,0.25)']} style={[StyleSheet.absoluteFill, { borderRadius: 16 }]} />
            <LinearGradient colors={['#3b82f6', '#a855f7']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.bannerPill}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>SUMMER</Text>
            </LinearGradient>
            <LinearGradient colors={['#f97316', '#ef4444']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.bannerDiscount}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>OFFRE LIMITÉE</Text>
            </LinearGradient>
          </ImageBackground>
        </View>
        <Pressable onPress={() => router.navigate('/shop')} style={{ marginTop: 22 }}>
          <LinearGradient colors={['#2563eb', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.bannerBtn}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Acheter maintenant</Text>
          </LinearGradient>
        </Pressable>
      </LinearGradient>
    </View>
  );
};

const ShopBySport = () => {
  const router = useRouter();
  const go = (category) => router.navigate({ pathname: '/shop', params: { category } });
  return (
    <View style={styles.section}>
      <Text style={styles.h2}>SHOP BY SPORT</Text>
      {SPORTS.map((s) => (
        <Pressable key={s.title} onPress={() => go(s.title)} style={styles.sport}>
          <LinearGradient colors={s.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.4)' }]} />
          <Image source={s.img} style={styles.sportImg} contentFit="contain" />
          <View style={{ padding: 24, position: 'absolute', bottom: 0, left: 0 }}>
            <Text style={{ color: '#fff', fontWeight: '300', letterSpacing: 1, opacity: 0.9 }}>Enjoy</Text>
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: '500' }}>With</Text>
            <Text style={styles.bigText}>{s.bigText}</Text>
            <Pressable onPress={() => go(s.title)} style={styles.browse}>
              <Text style={{ color: s.btn, fontWeight: '700', letterSpacing: 1 }}>Browse</Text>
            </Pressable>
          </View>
        </Pressable>
      ))}
    </View>
  );
};

const Services = () => (
  <View style={[styles.section, { backgroundColor: '#111827', paddingVertical: 40 }]}>
    <Text style={[styles.h2, { fontSize: 26 }]}>WHY CHOOSE US</Text>
    {SERVICES.map((s) => (
      <View key={s.title} style={styles.service}>
        <Ionicons name={s.icon} size={44} color={colors.primary} style={{ marginBottom: 12 }} />
        <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 6, textAlign: 'center' }}>{s.title}</Text>
        <Text style={{ color: '#d1d5db', textAlign: 'center' }}>{s.description}</Text>
      </View>
    ))}
  </View>
);

export default function Home() {
  const router = useRouter();
  const scrollRef = useRef(null);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      setFeatured((await fetchFeaturedProducts()) || []);
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger les produits'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
    <ScrollView
      ref={scrollRef}
      style={{ backgroundColor: colors.bg }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor="#fff" />}
    >
      <Hero />
      <Banner />
      <ShopBySport />

      <View style={[styles.section, { backgroundColor: '#1f2937', paddingHorizontal: 16 }]}>
        <Text style={[styles.h2, { fontSize: 26, textTransform: 'none', marginBottom: 6 }]}>Produits en Vedette</Text>
        <Text style={{ color: colors.muted, textAlign: 'center', marginBottom: 6 }}>Découvrez notre sélection de produits les plus populaires</Text>
        <Text style={{ color: colors.muted, textAlign: 'center', fontSize: 12, marginBottom: 24 }}>
          {featured.length} produit{featured.length !== 1 ? 's' : ''} disponible{featured.length !== 1 ? 's' : ''}
        </Text>
        <ErrorBox message={error} />
        {loading ? <View style={{ height: 120 }}><Loader /></View> : (
          <View style={{ gap: 24 }}>
            {featured.map((p) => <ProductCard key={p._id || p.id} product={p} />)}
          </View>
        )}
        {featured.length >= 8 && (
          <Pressable onPress={() => router.navigate('/shop')} style={{ alignSelf: 'center', marginTop: 32 }}>
            <LinearGradient colors={['#9333ea', '#2563eb']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 32, paddingVertical: 13, borderRadius: 30 }}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Voir tous les produits ({featured.length}+)</Text>
            </LinearGradient>
          </Pressable>
        )}
      </View>

      <View style={{ backgroundColor: '#000', paddingBottom: 24 }}>
        <RecommendedProducts />
        <RecentlyViewed />
      </View>

      <Services />
      <Footer />
    </ScrollView>
    <FloatingBolt onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })} />
    </View>
  );
}

const styles = StyleSheet.create({
  heroWrap: { paddingHorizontal: 16, paddingVertical: 16 },
  hero: { minHeight: 480, borderRadius: 24, justifyContent: 'center', overflow: 'hidden' },
  heroBadge: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  premium: { color: '#fff', fontSize: 12, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase', opacity: 0.9 },
  heroSub: { color: '#fff', fontSize: 18, fontWeight: '300', letterSpacing: 1.5, opacity: 0.9, marginBottom: 4 },
  heroTitle: { color: '#fff', fontSize: 42, fontWeight: '900', lineHeight: 46 },
  heroDesc: { color: '#fff', fontSize: 16, fontWeight: '500', marginTop: 12, maxWidth: 300, opacity: 0.95 },
  heroBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', backgroundColor: '#fff', paddingHorizontal: 26, paddingVertical: 13, borderRadius: 30, marginTop: 22 },
  heroBtnText: { color: '#000', fontWeight: '800', fontSize: 14, letterSpacing: 1, textTransform: 'uppercase' },
  dots: { position: 'absolute', bottom: 16, alignSelf: 'center', flexDirection: 'row', gap: 10 },
  dot: { width: 12, height: 12, borderRadius: 6 },

  bannerWrap: { paddingHorizontal: 16, paddingVertical: 20 },
  banner: { borderRadius: 24, borderWidth: 1, borderColor: 'rgba(59,130,246,0.3)', padding: 24 },
  bannerTag: { color: '#60a5fa', fontWeight: '700', letterSpacing: 3, fontSize: 13 },
  bannerTitle: { color: '#fff', fontSize: 56, fontWeight: '900', lineHeight: 60, marginTop: 10 },
  bannerTitle2: { color: '#f3f4f6', fontSize: 28, fontWeight: '700', marginTop: 8 },
  bannerTitle3: { color: '#e5e7eb', fontSize: 18, fontWeight: '600', marginTop: 8, textTransform: 'uppercase' },
  bannerText: { color: '#d1d5db', fontSize: 15, marginTop: 12 },
  bannerDate: { color: '#9ca3af', fontSize: 13, fontWeight: '500', marginTop: 10, marginBottom: 22 },
  bannerImg: { width: '100%', height: 220 },
  bannerPill: { position: 'absolute', top: 14, right: 14, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16 },
  bannerDiscount: { position: 'absolute', bottom: 14, left: 14, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8 },
  bannerBtn: { paddingVertical: 15, borderRadius: 30, alignItems: 'center' },

  section: { paddingVertical: 32, paddingHorizontal: 16 },
  h2: { color: '#fff', fontSize: 30, fontWeight: '700', textAlign: 'center', marginBottom: 24, textTransform: 'uppercase' },
  sport: { height: 320, borderRadius: 24, overflow: 'hidden', marginBottom: 20, backgroundColor: '#000' },
  sportImg: { position: 'absolute', right: -30, bottom: -20, width: '80%', height: '100%' },
  bigText: { color: '#fff', fontSize: 54, fontWeight: '900', opacity: 0.35, lineHeight: 58 },
  browse: { backgroundColor: '#fff', alignSelf: 'flex-start', paddingHorizontal: 26, paddingVertical: 11, borderRadius: 30, marginTop: 16 },
  service: { alignItems: 'center', backgroundColor: colors.card2, borderRadius: 16, padding: 24, marginBottom: 16 },
});
