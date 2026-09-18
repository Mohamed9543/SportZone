import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ImageBackground, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import ProductCard from '../../components/ProductCard';
import Footer from '../../components/Footer';
import { Container, cellWidth, useLayout, useMeasuredWidth } from '../../components/Layout';
import { FloatingBolt, RecentlyViewed, RecommendedProducts } from '../../components/Sections';
import { ErrorBox, Loader } from '../../components/ui';
import { errorMessage } from '../../lib/api';
import { fetchFeaturedProducts } from '../../lib/services';
import { colors } from '../../lib/theme';

const HERO_SLIDES = [
  { category: 'gym', img: require('../../assets/home/home.jpg'), ratio: 3289 / 4933, base: 'rgb(17,24,39)', overlay: ['rgba(17,24,39,0.85)', 'rgba(17,24,39,0.45)', 'rgba(17,24,39,0)'], accent: ['#dc2626', '#f97316'] },
  { category: 'swim', img: require('../../assets/home/swim.jpg'), ratio: 3036 / 4048, base: 'rgb(23,37,84)', overlay: ['rgba(23,37,84,0.85)', 'rgba(23,37,84,0.45)', 'rgba(23,37,84,0)'], accent: ['#06b6d4', '#2563eb'] },
  { category: 'football', img: require('../../assets/home/foot.jpg'), ratio: 2592 / 3888, base: 'rgb(20,83,45)', overlay: ['rgba(20,83,45,0.85)', 'rgba(20,83,45,0.45)', 'rgba(20,83,45,0)'], accent: ['#22c55e', '#059669'] },
  { category: 'basketball', img: require('../../assets/home/basket.jpg'), ratio: 2849 / 4273, base: 'rgb(124,45,18)', overlay: ['rgba(124,45,18,0.85)', 'rgba(124,45,18,0.45)', 'rgba(124,45,18,0)'], accent: ['#f97316', '#dc2626'] },
];

const SPORTS = [
  { title: 'Football', bigText: 'Legends', img: require('../../assets/category/haaland.png'), gradient: ['#16a34a', '#166534'], btn: '#16a34a' },
  { title: 'Basketball', bigText: 'Kings', img: require('../../assets/category/basket.png'), gradient: ['#f97316', '#c2410c'], btn: '#ea580c' },
  { title: 'Natation', bigText: 'Flow', img: require('../../assets/category/swim.png'), gradient: ['#38bdf8', '#0284c7'], btn: '#0284c7' },
  { title: 'Musculation', bigText: 'Power', img: require('../../assets/category/gym.png'), gradient: ['#1f2937', '#000000'], btn: '#d1d5db' },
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
  const { isWide, isMedium, width } = useLayout();
  const { height: winH } = useWindowDimensions();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % HERO_SLIDES.length), 4000);
    return () => clearInterval(id);
  }, []);

  const slide = HERO_SLIDES[index];
  const k = `home.hero.${slide.category}`;
  const ratioH = (width - 48) * slide.ratio;
  const heroHeight = isWide ? Math.round(Math.min(Math.max(620, ratioH), Math.max(620, winH * 0.9))) : isMedium ? 540 : 480;
  const title = isWide ? 84 : isMedium ? 64 : 42;

  return (
    <View style={{ width: '100%', paddingHorizontal: isWide ? 24 : 16, paddingVertical: 24 }}>
      <View style={[styles.hero, { minHeight: heroHeight }]}>
        {/* Photo sur toute la largeur du slider */}
        <Image source={slide.img} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="center" />
        <LinearGradient colors={slide.overlay} locations={[0, 0.4, 0.75]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[StyleSheet.absoluteFill, { borderRadius: 24 }]} />
        <View style={{ padding: isWide ? 64 : isMedium ? 48 : 22, paddingBottom: 60 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <LinearGradient colors={slide.accent} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.heroBadge}><Text style={{ color: '#fff', fontWeight: '800' }}>S</Text></LinearGradient>
            <Text style={styles.premium}>{t('home.premiumBadge')}</Text>
          </View>
          <Text style={[styles.heroSub, isWide && { fontSize: 30 }]}>{t(`${k}.subtitle`)}</Text>
          <Text style={[styles.heroTitle, { fontSize: title, lineHeight: title * 1.1 }]}>{t(`${k}.title`)}</Text>
          <Text style={[styles.heroTitle, { fontSize: title, lineHeight: title * 1.1, color: '#d1d5db' }]}>{t(`${k}.title2`)}</Text>
          <Text style={[styles.heroDesc, isWide && { fontSize: 24 }]}>{t(`${k}.description`)}</Text>

          <Pressable style={styles.heroBtn} onPress={() => router.navigate('/shop')}>
            <Text style={styles.heroBtnText}>{t('home.shopNow')}</Text>
            <Ionicons name="chevron-forward" size={18} color="#000" />
          </Pressable>

          <View style={{ flexDirection: 'row', gap: 28, marginTop: 32 }}>
            {[['5000+', t('home.statsAthletes')], ['Premium', t('home.statsQuality')], ['5-Year', t('home.statsWarranty')]].map(([v, l]) => (
              <View key={l}>
                <Text style={{ color: '#fff', fontSize: isWide ? 24 : 18, fontWeight: '700' }}>{v}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>{l}</Text>
              </View>
            ))}
          </View>
        </View>

        {isMedium && (
          <>
            <Pressable style={[styles.arrow, { left: 16 }]} onPress={() => setIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}>
              <Text style={{ color: '#fff', fontSize: 20 }}>←</Text>
            </Pressable>
            <Pressable style={[styles.arrow, { right: 16 }]} onPress={() => setIndex((i) => (i + 1) % HERO_SLIDES.length)}>
              <Text style={{ color: '#fff', fontSize: 20 }}>→</Text>
            </Pressable>
          </>
        )}

        <View style={styles.dots}>
          {HERO_SLIDES.map((s, i) =>
            i === index ? (
              <LinearGradient key={i} colors={slide.accent} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.dot, { width: 32 }]} />
            ) : (
              <Pressable key={i} onPress={() => setIndex(i)} style={[styles.dot, { backgroundColor: 'rgba(255,255,255,0.5)' }]} />
            )
          )}
        </View>
      </View>
    </View>
  );
};

const Banner = () => {
  const router = useRouter();
  const { isWide } = useLayout();
  return (
    <View style={{ width: '100%', paddingHorizontal: isWide ? 24 : 16, paddingVertical: isWide ? 64 : 24 }}>
      <LinearGradient colors={['rgba(59,130,246,0.15)', 'rgba(168,85,247,0.15)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.banner, isWide && { flexDirection: 'row', alignItems: 'center', minHeight: 560 }]}>
        <View style={[{ padding: isWide ? 64 : 24 }, isWide && { flex: 1 }]}>
          <Text style={styles.bannerTag}>OFFRE LIMITÉE</Text>
          <Text style={[styles.bannerTitle, isWide && { fontSize: 96, lineHeight: 96 }]}>VENTE</Text>
          <Text style={[styles.bannerTitle2, isWide && { fontSize: 36 }]}>ÉTÉ 2024</Text>
          <Text style={[styles.bannerTitle3, isWide && { fontSize: 24 }]}>JUSQU'À 70% DE RÉDUCTION</Text>
          <Text style={[styles.bannerText, isWide && { fontSize: 18, maxWidth: 448 }]}>Préparez-vous pour la saison avec notre collection premium de sportswear</Text>
          <Text style={styles.bannerDate}>Valable jusqu'au : 31 Août 2024</Text>
          {!isWide && <BannerImage />}
          <Pressable onPress={() => router.navigate('/shop')} style={{ marginTop: isWide ? 8 : 22, alignSelf: 'flex-start' }}>
            <LinearGradient colors={['#2563eb', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.bannerBtn}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>Acheter maintenant</Text>
            </LinearGradient>
          </Pressable>
        </View>
        {isWide && <View style={{ flex: 1.4, padding: 24 }}><BannerImage /></View>}
      </LinearGradient>
    </View>
  );
};

const BannerImage = () => {
  const { isWide } = useLayout();
  return (
  <ImageBackground source={require('../../assets/home/home2.jpg')} style={[styles.bannerImg, isWide && { height: 520, maxHeight: 520 }]} imageStyle={{ borderRadius: 16, borderWidth: 4, borderColor: 'rgba(255,255,255,0.2)' }}>
    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.25)']} style={[StyleSheet.absoluteFill, { borderRadius: 16 }]} />
    <LinearGradient colors={['#3b82f6', '#a855f7']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.bannerPill}>
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>SUMMER</Text>
    </LinearGradient>
    <LinearGradient colors={['#f97316', '#ef4444']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.bannerDiscount}>
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>OFFRE LIMITÉE</Text>
    </LinearGradient>
  </ImageBackground>
  );
};

const ShopBySport = () => {
  const router = useRouter();
  const { isWide, isMedium, width } = useLayout();
  const pad = isWide ? 24 : 16;
  const cols = isWide ? 4 : isMedium ? 2 : 1;
  const [gridW, onGridLayout] = useMeasuredWidth(Math.max(0, useLayout().width - 48 - 20));
  const w = gridW ? cellWidth(gridW, cols, 32) : 0;
  const go = (category) => router.navigate({ pathname: '/shop', params: { category } });
  return (
    <View style={{ backgroundColor: '#111827', paddingVertical: 64 }}>
      <View style={{ width: '100%', paddingHorizontal: pad }}>
        <Text style={[styles.h2, isWide && { fontSize: 48 }]}>SHOP BY SPORT</Text>
        <View onLayout={onGridLayout} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 32, width: '100%' }}>
          {SPORTS.map((s) => (
            <Pressable key={s.title} onPress={() => go(s.title)} style={[styles.sport, { width: w, height: isWide ? 384 : 320 }]}>
              <LinearGradient colors={s.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.3)' }]} />
              <Image source={s.img} style={styles.sportImg} contentFit="contain" contentPosition="bottom right" />
              <View style={{ padding: 28, position: 'absolute', bottom: 0, left: 0 }}>
                <Text style={{ color: '#fff', fontWeight: '300', letterSpacing: 1, opacity: 0.9 }}>Enjoy</Text>
                <Text style={{ color: '#fff', fontSize: 20, fontWeight: '500' }}>With</Text>
                <Text style={styles.bigText}>{s.bigText}</Text>
                <Pressable onPress={() => go(s.title)} style={styles.browse}>
                  <Text style={{ color: s.btn, fontWeight: '700', letterSpacing: 1 }}>Browse</Text>
                </Pressable>
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
};

const Services = () => {
  const { isWide, isMedium } = useLayout();
  const [gridW, onGridLayout] = useMeasuredWidth(Math.max(0, useLayout().width - 48 - 20));
  const cols = isWide ? 4 : isMedium ? 2 : 1;
  const w = gridW ? cellWidth(gridW, cols, 32) : 0;
  return (
    <View style={{ backgroundColor: '#111827', paddingVertical: 64 }}>
      <Container>
        <Text style={[styles.h2, { fontSize: isWide ? 36 : 28 }]}>WHY CHOOSE US</Text>
        <View onLayout={onGridLayout} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 32, width: '100%' }}>
          {SERVICES.map((s) => (
            <View key={s.title} style={[styles.service, { width: w }]}>
              <Ionicons name={s.icon} size={48} color={colors.primary} style={{ marginBottom: 14 }} />
              <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700', marginBottom: 8, textAlign: 'center' }}>{s.title}</Text>
              <Text style={{ color: '#d1d5db', textAlign: 'center' }}>{s.description}</Text>
            </View>
          ))}
        </View>
      </Container>
    </View>
  );
};

export default function Home() {
  const router = useRouter();
  const scrollRef = useRef(null);
  const { gridCols } = useLayout();
  const [gridW, onGridLayout] = useMeasuredWidth(Math.max(0, Math.min(useLayout().width, 1280) - 48 - 20));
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

  const cardW = gridW ? cellWidth(gridW, gridCols, 24) : 0;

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

        <View style={{ backgroundColor: '#1f2937', paddingVertical: 64 }}>
          <Container>
            <Text style={[styles.h2, { fontSize: 30, textTransform: 'none', marginBottom: 12 }]}>Produits en Vedette</Text>
            <Text style={{ color: colors.muted, textAlign: 'center', marginBottom: 12 }}>Découvrez notre sélection de produits les plus populaires</Text>
            <Text style={{ color: colors.muted, textAlign: 'center', fontSize: 14, marginBottom: 40 }}>
              {featured.length} produit{featured.length !== 1 ? 's' : ''} disponible{featured.length !== 1 ? 's' : ''}
            </Text>
            <ErrorBox message={error} />
            {loading ? <View style={{ height: 120 }}><Loader /></View> : (
              <View onLayout={onGridLayout} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 24, width: '100%' }}>
                {featured.map((p) => <ProductCard key={p._id || p.id} product={p} width={cardW} />)}
              </View>
            )}
            {featured.length >= 8 && (
              <Pressable onPress={() => router.navigate('/shop')} style={{ alignSelf: 'center', marginTop: 48 }}>
                <LinearGradient colors={['#9333ea', '#2563eb']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 32, paddingVertical: 13, borderRadius: 30 }}>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Voir tous les produits ({featured.length}+)</Text>
                </LinearGradient>
              </Pressable>
            )}
          </Container>
        </View>

        <View style={{ backgroundColor: '#000', paddingVertical: 32 }}>
          <Container>
            <RecommendedProducts noBorder />
            <RecentlyViewed />
          </Container>
        </View>

        <Services />
        <Footer />
      </ScrollView>
      <FloatingBolt onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })} />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 24, justifyContent: 'center', overflow: 'hidden' },
  heroBadge: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  premium: { color: '#fff', fontSize: 13, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase', opacity: 0.9 },
  heroSub: { color: '#fff', fontSize: 18, fontWeight: '300', letterSpacing: 1.5, opacity: 0.9, marginBottom: 4 },
  heroTitle: { color: '#fff', fontWeight: '900' },
  heroDesc: { color: '#fff', fontSize: 16, fontWeight: '500', marginTop: 14, maxWidth: 512, opacity: 0.95 },
  heroBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'flex-start', backgroundColor: '#fff', paddingHorizontal: 32, paddingVertical: 15, borderRadius: 30, marginTop: 28 },
  heroBtnText: { color: '#000', fontWeight: '800', fontSize: 15, letterSpacing: 1, textTransform: 'uppercase' },
  arrow: { position: 'absolute', top: '50%', backgroundColor: 'rgba(0,0,0,0.4)', width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  dots: { position: 'absolute', bottom: 24, alignSelf: 'center', flexDirection: 'row', gap: 12 },
  dot: { width: 12, height: 12, borderRadius: 6 },

  banner: { borderRadius: 24, borderWidth: 1, borderColor: 'rgba(59,130,246,0.3)', overflow: 'hidden' },
  bannerTag: { color: '#60a5fa', fontWeight: '700', letterSpacing: 3, fontSize: 14 },
  bannerTitle: { color: '#fff', fontSize: 64, fontWeight: '900', lineHeight: 68, marginTop: 12 },
  bannerTitle2: { color: '#f3f4f6', fontSize: 28, fontWeight: '700', marginTop: 12 },
  bannerTitle3: { color: '#e5e7eb', fontSize: 18, fontWeight: '600', marginTop: 12, textTransform: 'uppercase' },
  bannerText: { color: '#d1d5db', fontSize: 16, marginTop: 16 },
  bannerDate: { color: '#9ca3af', fontSize: 14, fontWeight: '500', marginTop: 12, marginBottom: 22 },
  bannerImg: { width: '100%', height: 260, maxHeight: 400 },
  bannerPill: { position: 'absolute', top: 16, right: 16, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 18 },
  bannerDiscount: { position: 'absolute', bottom: 16, left: 16, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  bannerBtn: { paddingHorizontal: 40, paddingVertical: 16, borderRadius: 30 },

  h2: { color: '#fff', fontSize: 30, fontWeight: '700', textAlign: 'center', marginBottom: 40, textTransform: 'uppercase' },
  sport: { borderRadius: 24, overflow: 'hidden', backgroundColor: '#000' },
  sportImg: { position: 'absolute', right: -20, bottom: -10, width: '85%', height: '100%' },
  bigText: { color: '#fff', fontSize: 60, fontWeight: '900', opacity: 0.35, lineHeight: 64 },
  browse: { backgroundColor: '#fff', alignSelf: 'flex-start', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 30, marginTop: 18 },
  service: { alignItems: 'center', backgroundColor: '#1f2937', borderRadius: 16, padding: 32 },
});
