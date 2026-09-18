import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import { productImage } from '../../components/ProductCard';
import { FloatingBolt, RecentlyViewed, RecommendedProducts } from '../../components/Sections';
import { Button, Chip, Empty, ErrorBox, GradientScreen, Loader } from '../../components/ui';
import { errorMessage, resolveImageUrl } from '../../lib/api';
import { fetchProductById, fetchProductReviews, fetchRelatedProducts } from '../../lib/services';
import { trackProductView } from '../../lib/recent';
import { colors, formatPrice, GRADIENT_BTN } from '../../lib/theme';

const { width: SCREEN_W } = Dimensions.get('window');
const IMG_W = SCREEN_W - 32;

const Stars = ({ value, size = 16 }) => (
  <View style={{ flexDirection: 'row' }}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Ionicons key={n} name={n <= Math.round(value) ? 'star' : 'star-outline'} size={size} color="#facc15" />
    ))}
  </View>
);

const GradientTitle = ({ children }) => (
  <MaskedView maskElement={<Text style={styles.title}>{children}</Text>}>
    <LinearGradient colors={['#60a5fa', '#c084fc', '#f472b6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
      <Text style={[styles.title, { opacity: 0 }]}>{children}</Text>
    </LinearGradient>
  </MaskedView>
);

export default function ProductDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const scrollRef = useRef(null);
  const { addToCart } = useShop();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [size, setSize] = useState(null);
  const [color, setColor] = useState(null);
  const [qty, setQty] = useState(1);
  const [imgIndex, setImgIndex] = useState(0);
  const [added, setAdded] = useState(false);
  const [needChoice, setNeedChoice] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setSize(null); setColor(null); setQty(1); setImgIndex(0);
    (async () => {
      try {
        const p = await fetchProductById(id);
        if (cancelled) return;
        setProduct(p);
        trackProductView(String(p._id || id));
        fetchRelatedProducts(id).then((r) => !cancelled && setRelated(r || [])).catch(() => {});
        fetchProductReviews(id).then((r) => !cancelled && setReviews(r || [])).catch(() => {});
      } catch (e) {
        if (!cancelled) setError(errorMessage(e, 'Produit introuvable'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  if (loading) return <Loader />;
  if (!product) {
    return (
      <GradientScreen>
        <Empty emoji="😕" title="Produit non trouvé" subtitle={error} action={<Button title="Retour à la boutique" onPress={() => router.replace('/shop')} style={{ alignSelf: 'stretch' }} />} />
      </GradientScreen>
    );
  }

  const images = product.images?.length ? product.images : [{ url: '' }];
  const onSale = product.compareAtPrice > product.price;
  const outOfStock = product.stock === 0;
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : product.rating || 0;

  const handleAdd = () => {
    if ((product.sizes?.length && !size) || (product.colors?.length && !color)) return setNeedChoice(true);
    setNeedChoice(false);
    addToCart({ ...product, id: product._id || product.id, image: productImage(product), size, color }, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <GradientScreen>
      <ScrollView ref={scrollRef} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Galerie */}
        <View style={styles.gallery}>
          <FlatList
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            data={images}
            keyExtractor={(_, i) => String(i)}
            onMomentumScrollEnd={(e) => setImgIndex(Math.round(e.nativeEvent.contentOffset.x / IMG_W))}
            renderItem={({ item }) => (
              <Image source={{ uri: resolveImageUrl(item.url) }} style={{ width: IMG_W, height: IMG_W }} contentFit="cover" />
            )}
          />
          {onSale && (
            <LinearGradient colors={['#f97316', '#dc2626']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.tag, { left: 16 }]}>
              <Text style={styles.tagText}>-{Math.round((1 - product.price / product.compareAtPrice) * 100)}%</Text>
            </LinearGradient>
          )}
          {outOfStock && (
            <LinearGradient colors={['#dc2626', '#db2777']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.tag, { right: 16 }]}>
              <Text style={styles.tagText}>Rupture</Text>
            </LinearGradient>
          )}
        </View>
        {images.length > 1 && (
          <View style={styles.dots}>
            {images.map((_, i) => <View key={i} style={[styles.dot, i === imgIndex && { backgroundColor: '#a855f7', width: 22 }]} />)}
          </View>
        )}

        <View style={{ padding: 16 }}>
          <Text style={styles.category}>{product.category}{product.brand ? ` · ${product.brand}` : ''}</Text>
          <GradientTitle>{product.name}</GradientTitle>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
            <Stars value={avg} />
            <Text style={{ color: colors.muted }}>{avg.toFixed(1)} ({reviews.length || product.reviewsCount || 0} avis)</Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 18 }}>
            <Text style={styles.price}>{Number(product.price).toLocaleString('fr-FR')} <Text style={styles.dt}>DT</Text></Text>
            {onSale && <Text style={styles.old}>{formatPrice(product.compareAtPrice)}</Text>}
          </View>
          <Text style={[styles.stock, { color: outOfStock ? '#f87171' : '#4ade80' }]}>
            {outOfStock ? 'Rupture de stock' : `En stock (${product.stock})`}
          </Text>

          {product.sizes?.length > 0 && (
            <>
              <Text style={styles.label}>Taille</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {product.sizes.map((s) => <Chip key={s} label={s} active={size === s} onPress={() => setSize(s)} />)}
              </ScrollView>
            </>
          )}
          {product.colors?.length > 0 && (
            <>
              <Text style={styles.label}>Couleur</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {product.colors.map((c) => <Chip key={c} label={c} active={color === c} onPress={() => setColor(c)} />)}
              </ScrollView>
            </>
          )}
          {needChoice && <View style={{ marginTop: 12 }}><ErrorBox message="Veuillez choisir la taille et/ou la couleur." /></View>}

          <View style={styles.buyRow}>
            <View style={styles.qty}>
              <Pressable hitSlop={8} onPress={() => setQty((q) => Math.max(1, q - 1))}><Ionicons name="remove" size={22} color="#fff" /></Pressable>
              <Text style={styles.qtyText}>{qty}</Text>
              <Pressable hitSlop={8} onPress={() => setQty((q) => Math.min(product.stock || 99, q + 1))}><Ionicons name="add" size={22} color="#fff" /></Pressable>
            </View>
            <Text style={{ color: colors.muted, flex: 1, textAlign: 'right' }}>
              Total : <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>{formatPrice(product.price * qty)}</Text>
            </Text>
          </View>

          <Pressable onPress={handleAdd} disabled={outOfStock} style={{ opacity: outOfStock ? 0.5 : 1, marginTop: 14 }}>
            <LinearGradient colors={outOfStock ? ['#374151', '#374151'] : added ? ['#16a34a', '#059669'] : GRADIENT_BTN} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.addBtn}>
              <Ionicons name={added ? 'checkmark' : 'cart-outline'} size={24} color="#fff" />
              <Text style={styles.addText}>{added ? 'Ajouté !' : `Ajouter au panier (${qty})`}</Text>
            </LinearGradient>
          </Pressable>
          {added && <Button title="Voir le panier" variant="outline" onPress={() => router.push('/cart')} style={{ marginTop: 10 }} />}

          <Text style={styles.label}>Description</Text>
          <Text style={{ color: '#d1d5db', lineHeight: 22 }}>{product.description}</Text>

          {/* Avis clients */}
          <Text style={[styles.h3, { marginTop: 30 }]}>Avis clients</Text>
          {reviews.length === 0 ? (
            <Text style={{ color: colors.muted, marginTop: 8 }}>Aucun avis pour le moment.</Text>
          ) : reviews.slice(0, 5).map((r) => (
            <View key={r._id} style={styles.review}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: '#fff', fontWeight: '600' }}>{r.user?.firstName || 'Client'}</Text>
                <Stars value={r.rating} size={14} />
              </View>
              <Text style={{ color: '#9ca3af', marginTop: 6 }}>{r.comment}</Text>
            </View>
          ))}

          {/* Produits similaires */}
          {related.length > 0 && (
            <>
              <Text style={[styles.h3, { marginTop: 30, marginBottom: 14 }]}>Produits similaires</Text>
              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={related}
                keyExtractor={(p) => p._id || p.id}
                contentContainerStyle={{ gap: 14 }}
                renderItem={({ item: p }) => (
                  <Pressable style={styles.rel} onPress={() => router.push(`/product/${p._id || p.id}`)}>
                    <Image source={{ uri: productImage(p) }} style={{ width: '100%', height: 130 }} contentFit="cover" />
                    <View style={{ padding: 12 }}>
                      <Text style={{ color: '#c084fc', fontSize: 12, marginBottom: 2 }}>{p.category}</Text>
                      <Text style={{ color: '#fff', fontWeight: '500' }} numberOfLines={1}>{p.name}</Text>
                      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18, marginTop: 6 }}>{formatPrice(p.price)}</Text>
                    </View>
                  </Pressable>
                )}
              />
            </>
          )}
        </View>

        <RecommendedProducts exclude={[String(product._id || id)]} />
        <RecentlyViewed exclude={String(product._id || id)} refreshKey={id} />
      </ScrollView>
      <FloatingBolt onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })} />
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  gallery: { margin: 16, marginBottom: 0, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#1f2937', backgroundColor: '#0a0f1a' },
  tag: { position: 'absolute', top: 16, paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20 },
  tagText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#374151' },
  category: { color: '#c084fc', fontSize: 13, marginBottom: 6 },
  title: { fontSize: 32, fontWeight: '900', lineHeight: 38, color: '#000' },
  price: { color: '#fff', fontSize: 44, fontWeight: '900' },
  dt: { color: '#9ca3af', fontSize: 24, fontWeight: '700' },
  old: { color: colors.muted, textDecorationLine: 'line-through', fontSize: 18 },
  stock: { marginTop: 4, fontWeight: '600' },
  label: { color: '#fff', fontWeight: '700', fontSize: 16, marginTop: 22, marginBottom: 10 },
  buyRow: { flexDirection: 'row', gap: 12, alignItems: 'center', marginTop: 22 },
  qty: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: '#111827', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, borderWidth: 1, borderColor: '#1f2937' },
  qtyText: { color: '#fff', fontWeight: '700', fontSize: 18, minWidth: 22, textAlign: 'center' },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 18, borderRadius: 16 },
  addText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  h3: { color: '#fff', fontSize: 26, fontWeight: '700' },
  review: { backgroundColor: 'rgba(17,24,39,0.6)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#1f2937', marginTop: 12 },
  rel: { width: 200, backgroundColor: 'rgba(17,24,39,0.6)', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#1f2937' },
});
