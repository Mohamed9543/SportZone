import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import { productImage } from '../../components/ProductCard';
import Footer from '../../components/Footer';
import { FloatingBolt, RecentlyViewed, RecommendedProducts } from '../../components/Sections';
import { Button, Empty, ErrorBox, GradientScreen, Loader } from '../../components/ui';
import api, { errorMessage, resolveImageUrl } from '../../lib/api';
import { fetchProductById, fetchProductReviews, fetchRelatedProducts } from '../../lib/services';
import { trackProductView } from '../../lib/recent';
import { colors } from '../../lib/theme';

const dt = (n) => `${Number(n || 0).toLocaleString('en-US')} DT`;

const GradientText = ({ children, style }) => (
  <MaskedView maskElement={<Text style={[styles.title, style]}>{children}</Text>}>
    <LinearGradient colors={['#60a5fa', '#c084fc', '#f472b6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
      <Text style={[styles.title, style, { opacity: 0 }]}>{children}</Text>
    </LinearGradient>
  </MaskedView>
);

const OptionChip = ({ label, active, onPress }) => (
  <Pressable onPress={onPress} style={[styles.opt, active && styles.optActive]}>
    <Text style={{ color: active ? '#fff' : '#9ca3af', fontWeight: '500' }}>{label}</Text>
  </Pressable>
);

export default function ProductDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const scrollRef = useRef(null);
  const { addToCart, user } = useShop();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [size, setSize] = useState(null);
  const [color, setColor] = useState(null);
  const [qty, setQty] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [added, setAdded] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);
  const [wishMsg, setWishMsg] = useState('');
  const [width, setWidth] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setQty(1); setSelectedImage(0);
    (async () => {
      try {
        const p = await fetchProductById(id);
        if (cancelled) return;
        setProduct(p);
        setSize(p.sizes?.[0] || null);
        setColor(p.colors?.[0] || null);
        trackProductView(String(p._id || id));
        fetchRelatedProducts(id).then((r) => !cancelled && setRelated(r || [])).catch(() => {});
        fetchProductReviews(id).then((r) => !cancelled && setReviews(r || [])).catch(() => {});
        if (user) {
          api.get('/auth/wishlist')
            .then(({ data }) => !cancelled && setInWishlist((data.wishlist || []).some((w) => String(w._id || w) === String(id))))
            .catch(() => {});
        }
      } catch (e) {
        if (!cancelled) setError(errorMessage(e, 'Impossible de charger ce produit. Vérifiez que le backend est démarré.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id, user]);

  const hasVariants = product?.variants?.length > 0;
  const stock = useMemo(() => {
    if (!product) return 0;
    if (!hasVariants) return product.stock || 0;
    const v = product.variants.find((x) => (x.size || null) === (size || null) && (x.color || null) === (color || null));
    return v ? v.stock : 0;
  }, [product, hasVariants, size, color]);

  useEffect(() => setQty(1), [size, color]);

  if (loading) return <Loader />;
  if (!product) {
    return (
      <GradientScreen>
        <Empty emoji="😕" title="Produit non trouvé" subtitle={error}
          action={<Button title="Retour à la boutique" onPress={() => router.replace('/shop')} style={{ alignSelf: 'stretch' }} />} />
      </GradientScreen>
    );
  }

  const images = product.images?.length ? product.images : [{ url: '' }];
  const onSale = product.compareAtPrice > product.price;
  const reviewsCount = reviews.length || product.reviewsCount || 0;
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : product.rating || 0;
  const avail = stock === 0
    ? { label: 'Rupture de stock', color: '#f87171', dot: '#ef4444' }
    : stock <= 5
    ? { label: `Stock faible (${stock})`, color: '#fb923c', dot: '#f97316' }
    : { label: `Disponible (${stock} en stock)`, color: '#4ade80', dot: '#22c55e' };

  const handleAdd = () => {
    if (stock === 0) return;
    addToCart({ ...product, id: product._id || product.id, image: productImage(product), size, color }, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const toggleWishlist = async () => {
    if (!user) {
      setWishMsg('Connectez-vous pour ajouter des produits à votre wishlist');
      return setTimeout(() => setWishMsg(''), 2500);
    }
    setWishBusy(true);
    try {
      if (inWishlist) await api.delete(`/auth/wishlist/${id}`);
      else await api.post(`/auth/wishlist/${id}`);
      setInWishlist(!inWishlist);
    } catch {
      setWishMsg('Impossible de mettre à jour la wishlist');
      setTimeout(() => setWishMsg(''), 2500);
    } finally {
      setWishBusy(false);
    }
  };

  const btnColors = added ? ['#16a34a', '#10b981'] : stock === 0 ? ['#374151', '#1f2937'] : ['#f97316', '#ec4899', '#a855f7'];

  return (
    <GradientScreen>
      <ScrollView ref={scrollRef} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <View style={{ padding: 16, paddingTop: 20 }}>
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/shop'))} style={styles.back}>
            <Ionicons name="chevron-back" size={20} color="#9ca3af" />
            <Text style={{ color: '#9ca3af', fontSize: 15 }}>Retour à la boutique</Text>
          </Pressable>

          {/* Galerie */}
          <View style={styles.gallery}>
            <Image source={{ uri: resolveImageUrl(images[selectedImage]?.url) }} style={{ width: '100%', aspectRatio: 1 }} contentFit="cover" />
            {product.isFeatured && (
              <LinearGradient colors={['#f97316', '#dc2626']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.tag, { left: 20 }]}>
                <Text style={styles.tagText}>Populaire</Text>
              </LinearGradient>
            )}
            {onSale && (
              <LinearGradient colors={['#dc2626', '#db2777']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.tag, { right: 20 }]}>
                <Text style={styles.tagText}>-{Math.round(100 - (product.price / product.compareAtPrice) * 100)}%</Text>
              </LinearGradient>
            )}
          </View>

          {images.length > 1 && (
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={images}
              keyExtractor={(_, i) => String(i)}
              contentContainerStyle={{ gap: 14, paddingVertical: 14, paddingHorizontal: 4 }}
              renderItem={({ item, index }) => (
                <Pressable onPress={() => setSelectedImage(index)} style={[styles.thumb, selectedImage === index && styles.thumbActive]}>
                  <Image source={{ uri: resolveImageUrl(item.url) }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                </Pressable>
              )}
            />
          )}

          {/* Disponibilité */}
          <View style={styles.availBox}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexShrink: 1 }}>
              <View style={[styles.availDot, { backgroundColor: avail.dot }]} />
              <Text style={{ color: avail.color, flexShrink: 1 }}>{avail.label}</Text>
            </View>
            <Text style={{ color: '#9ca3af', fontSize: 14 }}>Marque: <Text style={{ color: '#fff', fontWeight: '500' }}>{product.brand}</Text></Text>
          </View>

          {/* Infos */}
          <View style={{ marginTop: 28 }}>
            <View style={styles.catPill}>
              <Ionicons name="pricetag-outline" size={16} color="#c084fc" />
              <Text style={{ color: '#c084fc', fontWeight: '500', fontSize: 14 }}>{product.category}</Text>
              {product.subcategory ? <><Text style={{ color: '#6b7280' }}>•</Text><Text style={{ color: '#9ca3af', fontSize: 14 }}>{product.subcategory}</Text></> : null}
            </View>

            <GradientText>{product.name}</GradientText>

            <View style={styles.ratingRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Ionicons key={i} name={i < Math.floor(avg) ? 'star' : 'star-outline'} size={22} color={i < Math.floor(avg) ? '#eab308' : '#374151'} />
                ))}
                <Text style={{ marginLeft: 8, color: '#fff', fontSize: 18, fontWeight: '700' }}>{avg.toFixed(1)}/5</Text>
              </View>
              <Text style={{ color: '#9ca3af' }}>•</Text>
              <Text style={{ color: '#9ca3af' }}>{reviewsCount} avis</Text>
            </View>

            <View style={styles.priceBox}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 14, flexWrap: 'wrap' }}>
                <Text style={styles.price}>{Number(product.price).toLocaleString('en-US')} <Text style={styles.dt}>DT</Text></Text>
                {onSale && <Text style={styles.old}>{dt(product.compareAtPrice)}</Text>}
              </View>
            </View>

            {product.sizes?.length > 0 && (
              <View style={{ marginTop: 28 }}>
                <Text style={styles.optLabel}>Taille</Text>
                <View style={styles.optWrap}>
                  {product.sizes.map((s) => <OptionChip key={s} label={s} active={size === s} onPress={() => setSize(s)} />)}
                </View>
              </View>
            )}
            {product.colors?.length > 0 && (
              <View style={{ marginTop: 28 }}>
                <Text style={styles.optLabel}>Couleur</Text>
                <View style={styles.optWrap}>
                  {product.colors.map((c) => <OptionChip key={c} label={c} active={color === c} onPress={() => setColor(c)} />)}
                </View>
              </View>
            )}

            {/* Quantité */}
            <View style={{ marginTop: 28 }}>
              <Text style={styles.optLabel}>Quantité</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                <View style={styles.stepper}>
                  <Pressable disabled={qty <= 1} onPress={() => setQty((q) => Math.max(1, q - 1))} style={[styles.stepBtn, qty <= 1 && { opacity: 0.4 }]}>
                    <Ionicons name="remove" size={20} color="#fff" />
                  </Pressable>
                  <Text style={styles.stepQty}>{qty}</Text>
                  <Pressable disabled={qty >= stock} onPress={() => setQty((q) => Math.min(stock, q + 1))} style={[styles.stepBtn, qty >= stock && { opacity: 0.4 }]}>
                    <Ionicons name="add" size={20} color="#fff" />
                  </Pressable>
                </View>
                <Text style={{ color: '#9ca3af', fontSize: 16 }}>Total: <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>  {dt(product.price * qty)}</Text></Text>
              </View>
            </View>

            {/* Ajouter au panier + wishlist */}
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 28 }}>
              <Pressable onPress={handleAdd} disabled={stock === 0} style={{ flex: 1 }}>
                <LinearGradient colors={btnColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.addBtn}>
                  <Ionicons name={added ? 'checkmark' : stock === 0 ? 'cube-outline' : 'cart-outline'} size={26} color="#fff" />
                  <Text style={styles.addText} numberOfLines={1}>
                    {added ? 'Ajouté au panier !' : stock === 0 ? 'Rupture de stock' : `Ajouter au panier (${qty})`}
                  </Text>
                </LinearGradient>
              </Pressable>
              <Pressable onPress={toggleWishlist} disabled={wishBusy} style={[styles.heart, inWishlist && styles.heartActive]}>
                <Ionicons name={inWishlist ? 'heart' : 'heart-outline'} size={26} color={inWishlist ? '#f472b6' : '#9ca3af'} />
              </Pressable>
            </View>
            {wishMsg ? <View style={{ marginTop: 12 }}><ErrorBox message={wishMsg} /></View> : null}
            {added && <Button title="Voir le panier" variant="outline" onPress={() => router.push('/cart')} style={{ marginTop: 12 }} />}

            {product.features?.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.h3}>Caractéristiques</Text>
                {product.features.map((f, i) => (
                  <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#3b82f6' }} />
                    <Text style={{ color: '#d1d5db', flex: 1 }}>{f}</Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.section}>
              <Text style={styles.h3}>Description</Text>
              <Text style={{ color: '#d1d5db', fontSize: 17, lineHeight: 27, marginTop: 14 }}>{product.description}</Text>
            </View>
          </View>

          {/* Avis */}
          <View style={[styles.section, { marginTop: 40, paddingTop: 30 }]}>
            <Text style={[styles.h3, { fontSize: 28 }]}>Avis clients</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
              <Text style={{ color: '#fff', fontSize: 34, fontWeight: '900' }}>{avg.toFixed(1)}</Text>
              <Text style={{ color: '#9ca3af' }}>{reviewsCount} avis</Text>
            </View>
            {reviews.length === 0 ? (
              <Text style={{ color: colors.muted, marginTop: 12 }}>Aucun avis pour le moment.</Text>
            ) : reviews.slice(0, 5).map((r) => (
              <View key={r._id} style={styles.review}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: '#fff', fontWeight: '600' }}>{r.user?.firstName || 'Client'}</Text>
                  <View style={{ flexDirection: 'row' }}>
                    {[1, 2, 3, 4, 5].map((n) => <Ionicons key={n} name={n <= r.rating ? 'star' : 'star-outline'} size={14} color="#eab308" />)}
                  </View>
                </View>
                <Text style={{ color: '#9ca3af', marginTop: 6 }}>{r.comment}</Text>
              </View>
            ))}
          </View>

          {/* Produits similaires */}
          {related.length > 0 && (
            <View style={[styles.section, { marginTop: 40, paddingTop: 30 }]}>
              <Text style={[styles.h3, { fontSize: 28, marginBottom: 18 }]}>Produits similaires</Text>
              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={related}
                keyExtractor={(p) => p._id || p.id}
                contentContainerStyle={{ gap: 14 }}
                renderItem={({ item: p }) => (
                  <Pressable style={styles.rel} onPress={() => router.push(`/product/${p._id || p.id}`)}>
                    <Image source={{ uri: productImage(p) }} style={{ width: '100%', height: 130 }} contentFit="cover" />
                    <View style={{ padding: 14 }}>
                      <Text style={{ color: '#c084fc', fontSize: 13, marginBottom: 2 }}>{p.category}</Text>
                      <Text style={{ color: '#fff', fontWeight: '500' }} numberOfLines={1}>{p.name}</Text>
                      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 20, marginTop: 8 }}>{dt(p.price)}</Text>
                    </View>
                  </Pressable>
                )}
              />
            </View>
          )}
        </View>

        <RecommendedProducts exclude={[String(product._id || id)]} />
        <View style={{ height: 24 }} />
        <RecentlyViewed exclude={String(product._id || id)} refreshKey={id} />
        <View style={{ height: 40 }} />
        <Footer />
      </ScrollView>
      <FloatingBolt onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })} />
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 22 },
  gallery: { borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#1f2937', backgroundColor: '#fff' },
  tag: { position: 'absolute', top: 20, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 22 },
  tagText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  thumb: { width: 80, height: 80, borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: '#1f2937' },
  thumbActive: { borderColor: '#3b82f6' },
  availBox: { backgroundColor: 'rgba(17,24,39,0.5)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#1f2937', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  availDot: { width: 12, height: 12, borderRadius: 6 },
  catPill: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', backgroundColor: 'rgba(17,24,39,0.5)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginBottom: 16 },
  title: { fontSize: 40, fontWeight: '900', lineHeight: 46, color: '#000' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 22, flexWrap: 'wrap' },
  priceBox: { paddingVertical: 24, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#1f2937', marginTop: 24 },
  price: { color: '#fff', fontSize: 56, fontWeight: '900' },
  dt: { color: '#9ca3af', fontSize: 30, fontWeight: '700' },
  old: { color: '#6b7280', textDecorationLine: 'line-through', fontSize: 22 },
  optLabel: { color: '#fff', fontSize: 18, fontWeight: '500', marginBottom: 12 },
  optWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  opt: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, borderWidth: 2, borderColor: '#1f2937' },
  optActive: { borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.2)' },
  stepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#111827', borderRadius: 16, borderWidth: 1, borderColor: '#1f2937', overflow: 'hidden' },
  stepBtn: { padding: 18 },
  stepQty: { color: '#fff', fontSize: 20, fontWeight: '700', minWidth: 70, textAlign: 'center' },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 20, borderRadius: 16 },
  addText: { color: '#fff', fontSize: 19, fontWeight: '700', flexShrink: 1 },
  heart: { paddingHorizontal: 22, borderRadius: 16, borderWidth: 2, borderColor: '#1f2937', alignItems: 'center', justifyContent: 'center' },
  heartActive: { borderColor: '#ec4899', backgroundColor: 'rgba(236,72,153,0.2)' },
  section: { paddingTop: 28, borderTopWidth: 1, borderTopColor: '#1f2937', marginTop: 28 },
  h3: { color: '#fff', fontSize: 24, fontWeight: '700' },
  review: { backgroundColor: 'rgba(17,24,39,0.4)', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: '#1f2937', marginTop: 14 },
  rel: { width: 210, backgroundColor: 'rgba(17,24,39,0.5)', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#1f2937' },
});
