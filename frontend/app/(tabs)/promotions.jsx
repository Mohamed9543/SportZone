import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useShop } from '../../context/ShopContext';
import CountdownTimer from '../../components/CountdownTimer';
import Footer from '../../components/Footer';
import { Container, GradientText, cellWidth, useLayout, useMeasuredWidth } from '../../components/Layout';
import { productImage } from '../../components/ProductCard';
import { resolveImageUrl } from '../../lib/api';
import { fetchBundles, fetchProducts } from '../../lib/services';

const dt = (n) => `${Number(n || 0).toLocaleString('en-US')} DT`;

const ProductCardPromo = ({ p, width, onAdd }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const discount = Math.round(100 - (p.price / p.compareAtPrice) * 100);
  return (
    <View style={[styles.card, { width, borderColor: 'rgba(239,68,68,0.2)' }]}>
      <Pressable onPress={() => router.push(`/product/${p._id}`)}>
        <LinearGradient colors={['#1f2937', '#000']} style={{ height: 224 }}>
          <Image source={{ uri: productImage(p) }} style={{ width: '100%', height: '100%', opacity: 0.85 }} contentFit="cover" />
        </LinearGradient>
        <LinearGradient colors={['#dc2626', '#f97316']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.badge}>
          <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>-{discount}%</Text>
        </LinearGradient>
        {p.saleEndsAt ? (
          <View style={styles.timer}><CountdownTimer endDate={p.saleEndsAt} /></View>
        ) : null}
      </Pressable>
      <View style={{ padding: 20, gap: 12 }}>
        <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }} numberOfLines={1}>{p.name}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="star" size={16} color="#facc15" />
          <Text style={{ color: '#6b7280', fontSize: 12 }}>{(p.rating || 0).toFixed(1)}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
          <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{dt(p.price)}</Text>
          <Text style={{ color: '#6b7280', fontSize: 14, textDecorationLine: 'line-through' }}>{dt(p.compareAtPrice)}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, paddingTop: 8 }}>
          <Pressable style={[styles.btn, styles.ghost, { flex: 1 }]} onPress={() => router.push(`/product/${p._id}`)}>
            <Text style={styles.btnText}>{t('promo.view')}</Text>
          </Pressable>
          <Pressable
            disabled={!p.stock}
            onPress={() => { onAdd(p); setAdded(true); setTimeout(() => setAdded(false), 1200); }}
            style={{ flex: 1, opacity: p.stock ? 1 : 0.5 }}
          >
            <LinearGradient colors={['#dc2626', '#f97316']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btn}>
              <Ionicons name={added ? 'checkmark' : 'cart-outline'} size={14} color="#fff" />
              <Text style={styles.btnText}>{added ? t('promo.added') : t('promo.add')}</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default function Promotions() {
  const { t } = useTranslation();
  const { addToCart } = useShop();
  const { isWide, isMedium, width } = useLayout();
  const [gridW, onGridLayout] = useMeasuredWidth(Math.max(0, Math.min(width, 1280) - 48 - 20));
  const [products, setProducts] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const [productsData, bundlesData] = await Promise.all([
          fetchProducts({ onSale: 'true', sort: 'newest' }),
          fetchBundles().catch(() => []),
        ]);
        setProducts(productsData.products || []);
        setBundles(bundlesData || []);
      } catch {
        // affichage vide géré plus bas
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const flash = (msg) => { setNotice(msg); setTimeout(() => setNotice(''), 2500); };

  const handleAddToCart = (p) => {
    if (!p.stock) return;
    addToCart({ id: p._id, name: p.name, price: p.price, image: productImage(p), category: p.category, brand: p.brand }, 1);
    flash(t('promo.addedToCart', { name: p.name }));
  };

  // Ajoute chaque produit du pack, prix réparti proportionnellement pour que le total corresponde au prix du pack.
  const handleAddBundle = (bundle) => {
    const ratio = bundle.originalTotal > 0 ? bundle.price / bundle.originalTotal : 1;
    bundle.products.forEach(({ product, quantity }) => {
      if (!product || !product.isActive) return;
      addToCart(
        {
          id: product._id,
          name: t('promo.packLabel', { name: product.name, pack: bundle.name }),
          price: Math.round(product.price * ratio * 100) / 100,
          image: productImage(product),
        },
        quantity
      );
    });
    flash(t('promo.packAdded', { name: bundle.name }));
  };

  const cols4 = isWide ? 4 : isMedium ? 2 : 1;
  const cols3 = isWide ? 3 : isMedium ? 2 : 1;
  const w4 = cellWidth(gridW, cols4, 24);
  const w3 = cellWidth(gridW, cols3, 24);

  return (
    <ScrollView style={{ backgroundColor: '#000' }}>
      <Container style={{ paddingVertical: 64 }}>
        <View style={{ alignItems: 'center', marginBottom: 48 }}>
          <View style={styles.tag}>
            <Ionicons name="pricetag-outline" size={16} color="#f87171" />
            <Text style={{ color: '#f87171', fontWeight: '500', fontSize: 14 }}>{t('promo.badge')}</Text>
          </View>
          <GradientText align="center" colors={['#f87171', '#f97316']} style={styles.title}>{t('promo.title')}</GradientText>
          <Text style={{ color: '#9ca3af' }}>{t('promo.subtitle')}</Text>
        </View>

        {notice ? (
          <View style={styles.notice}><Text style={{ color: '#4ade80' }}>{notice}</Text></View>
        ) : null}

        {loading ? (
          <View style={{ alignItems: 'center', paddingVertical: 96 }}>
            <View style={styles.spinner} />
          </View>
        ) : products.length === 0 && bundles.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 96 }}>
            <Text style={{ color: '#d1d5db', fontSize: 24, marginBottom: 16, textAlign: 'center' }}>{t('promo.none')}</Text>
            <Pressable onPress={() => router.navigate('/shop')}>
              <LinearGradient colors={['#2563eb', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 32, paddingVertical: 13, borderRadius: 12 }}>
                <Text style={{ color: '#fff', fontWeight: '500' }}>{t('promo.viewShop')}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        ) : (
          <View onLayout={onGridLayout}>
            {products.length > 0 && (
              <View style={{ marginBottom: 64 }}>
                <View style={styles.h2Row}>
                  <Ionicons name="pricetag-outline" size={24} color="#f87171" />
                  <Text style={styles.h2}>{t('promo.flash')}</Text>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 24 }}>
                  {products.map((p) => <ProductCardPromo key={p._id} p={p} width={w4} onAdd={handleAddToCart} />)}
                </View>
              </View>
            )}

            {bundles.length > 0 && (
              <View>
                <View style={styles.h2Row}>
                  <Ionicons name="cube-outline" size={24} color="#c084fc" />
                  <Text style={styles.h2}>{t('promo.bundles')}</Text>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 24 }}>
                  {bundles.map((bundle) => (
                    <View key={bundle._id} style={[styles.card, { width: w3, borderColor: 'rgba(168,85,247,0.2)', padding: 24 }]}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                        <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700', flex: 1 }}>{bundle.name}</Text>
                        {bundle.savings > 0 && (
                          <View style={styles.savings}><Text style={{ color: '#d8b4fe', fontSize: 12, fontWeight: '700' }}>-{bundle.savings.toLocaleString('en-US')} DT</Text></View>
                        )}
                      </View>
                      <Text style={{ color: '#9ca3af', fontSize: 14, marginBottom: 16 }}>{bundle.description}</Text>
                      <View style={{ flexDirection: 'row', marginBottom: 16 }}>
                        {bundle.products.map(({ product }, i) => product && (
                          <Image
                            key={product._id}
                            source={{ uri: resolveImageUrl(product.images?.[0]?.url) }}
                            style={[styles.bundleImg, i > 0 && { marginLeft: -12 }]}
                            contentFit="cover"
                          />
                        ))}
                      </View>
                      <View style={{ marginBottom: 16, gap: 4 }}>
                        {bundle.products.map(({ product, quantity }) => product && (
                          <Text key={product._id} style={{ color: '#9ca3af', fontSize: 14 }}>• {quantity} × {product.name}</Text>
                        ))}
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 16 }}>
                        <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{dt(bundle.price)}</Text>
                        {bundle.originalTotal > bundle.price && (
                          <Text style={{ color: '#6b7280', fontSize: 14, textDecorationLine: 'line-through' }}>{dt(bundle.originalTotal)}</Text>
                        )}
                      </View>
                      <Pressable onPress={() => handleAddBundle(bundle)}>
                        <LinearGradient colors={['#9333ea', '#2563eb']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.btn, { paddingVertical: 13, borderRadius: 12 }]}>
                          <Ionicons name="cart-outline" size={16} color="#fff" />
                          <Text style={[styles.btnText, { fontWeight: '500' }]}>{t('promo.addBundle')}</Text>
                        </LinearGradient>
                      </Pressable>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        )}
      </Container>
      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tag: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)', borderRadius: 20, marginBottom: 16 },
  title: { fontSize: 48, fontWeight: '900', marginBottom: 12 },
  notice: { alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 10, backgroundColor: 'rgba(34,197,94,0.1)', borderWidth: 1, borderColor: 'rgba(34,197,94,0.3)', borderRadius: 12, marginBottom: 24 },
  spinner: { width: 64, height: 64, borderRadius: 32, borderWidth: 4, borderColor: '#ef4444', borderTopColor: 'transparent' },
  h2Row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 24 },
  h2: { color: '#fff', fontSize: 24, fontWeight: '700' },
  card: { backgroundColor: 'rgba(17,24,39,0.8)', borderRadius: 24, overflow: 'hidden', borderWidth: 1 },
  badge: { position: 'absolute', top: 16, left: 16, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14 },
  timer: { position: 'absolute', bottom: 16, right: 16, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: 'rgba(0,0,0,0.8)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)', borderRadius: 16 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 12 },
  ghost: { backgroundColor: '#1f2937', borderWidth: 1, borderColor: '#374151' },
  btnText: { color: '#fff', fontSize: 14 },
  savings: { paddingHorizontal: 8, paddingVertical: 4, backgroundColor: 'rgba(168,85,247,0.2)', borderRadius: 12 },
  bundleImg: { width: 56, height: 56, borderRadius: 12, borderWidth: 2, borderColor: '#111827', backgroundColor: '#1f2937' },
});
