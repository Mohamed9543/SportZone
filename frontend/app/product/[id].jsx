import React, { useEffect, useState } from 'react';
import { Dimensions, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../../context/ShopContext';
import ProductCard from '../../components/ProductCard';
import { Button, Card, Chip, Empty, ErrorBox, Loader } from '../../components/ui';
import { errorMessage, resolveImageUrl } from '../../lib/api';
import { fetchProductById, fetchProductReviews, fetchRelatedProducts } from '../../lib/services';
import { colors, formatPrice } from '../../lib/theme';

const { width: SCREEN_W } = Dimensions.get('window');

const Stars = ({ value }) => (
  <View style={{ flexDirection: 'row' }}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Ionicons key={n} name={n <= Math.round(value) ? 'star' : 'star-outline'} size={14} color={colors.warning} />
    ))}
  </View>
);

export default function ProductDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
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
  if (!product) return <Empty emoji="😕" title="Produit introuvable" subtitle={error} />;

  const images = product.images?.length ? product.images : [{ url: '' }];
  const onSale = product.compareAtPrice > product.price;
  const outOfStock = product.stock === 0;

  const handleAdd = () => {
    if ((product.sizes?.length && !size) || (product.colors?.length && !color)) {
      setNeedChoice(true);
      return;
    }
    setNeedChoice(false);
    addToCart({ ...product, id: product._id || product.id, size, color }, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <FlatList
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        data={images}
        keyExtractor={(_, i) => String(i)}
        onMomentumScrollEnd={(e) => setImgIndex(Math.round(e.nativeEvent.contentOffset.x / SCREEN_W))}
        renderItem={({ item }) => (
          <Image source={{ uri: resolveImageUrl(item.url) }} style={{ width: SCREEN_W, height: SCREEN_W, backgroundColor: colors.card2 }} contentFit="cover" />
        )}
      />
      {images.length > 1 && (
        <View style={styles.dots}>
          {images.map((_, i) => <View key={i} style={[styles.dot, i === imgIndex && { backgroundColor: colors.primary }]} />)}
        </View>
      )}

      <View style={{ padding: 16 }}>
        <Text style={styles.brand}>{product.brand} · {product.category}</Text>
        <Text style={styles.name}>{product.name}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 8 }}>
          <Stars value={product.rating || 0} />
          <Text style={{ color: colors.muted }}>{(product.rating || 0).toFixed(1)} ({product.reviewsCount || 0} avis)</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          {onSale && <Text style={styles.old}>{formatPrice(product.compareAtPrice)}</Text>}
        </View>
        <Text style={[styles.stock, { color: outOfStock ? colors.danger : colors.success }]}>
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
        {needChoice && <ErrorBox message="Veuillez choisir la taille et/ou la couleur." />}

        <View style={styles.buyRow}>
          <View style={styles.qty}>
            <Pressable hitSlop={8} onPress={() => setQty((q) => Math.max(1, q - 1))}><Ionicons name="remove" size={22} color="#fff" /></Pressable>
            <Text style={styles.qtyText}>{qty}</Text>
            <Pressable hitSlop={8} onPress={() => setQty((q) => Math.min(product.stock || 99, q + 1))}><Ionicons name="add" size={22} color="#fff" /></Pressable>
          </View>
          <Button
            title={added ? '✓ Ajouté au panier' : 'Ajouter au panier'}
            onPress={handleAdd}
            disabled={outOfStock}
            style={{ flex: 1 }}
          />
        </View>
        {added && <Button title="Voir le panier" variant="outline" onPress={() => router.push('/cart')} style={{ marginTop: 10 }} />}

        <Text style={styles.label}>Description</Text>
        <Text style={{ color: colors.muted, lineHeight: 21 }}>{product.description}</Text>

        <Text style={[styles.label, { marginTop: 24 }]}>Avis clients ({reviews.length})</Text>
        {reviews.length === 0 ? <Text style={{ color: colors.muted }}>Aucun avis pour le moment.</Text> : reviews.slice(0, 5).map((r) => (
          <Card key={r._id} style={{ marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.text, fontWeight: '600' }}>{r.user?.firstName || 'Client'}</Text>
              <Stars value={r.rating} />
            </View>
            <Text style={{ color: colors.muted, marginTop: 6 }}>{r.comment}</Text>
          </Card>
        ))}
      </View>

      {related.length > 0 && (
        <View>
          <Text style={[styles.label, { paddingHorizontal: 16 }]}>Produits similaires</Text>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={related}
            keyExtractor={(p) => p._id || p.id}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
            renderItem={({ item }) => <ProductCard product={item} width={290} />}
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.border },
  brand: { color: colors.muted, textTransform: 'uppercase', fontSize: 12 },
  name: { color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 4 },
  price: { color: colors.text, fontSize: 26, fontWeight: '800' },
  old: { color: colors.muted, textDecorationLine: 'line-through', fontSize: 16 },
  stock: { marginTop: 4, fontWeight: '600' },
  label: { color: colors.text, fontWeight: '700', fontSize: 16, marginTop: 20, marginBottom: 10 },
  buyRow: { flexDirection: 'row', gap: 12, alignItems: 'center', marginTop: 22 },
  qty: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.card, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: colors.border },
  qtyText: { color: '#fff', fontWeight: '700', fontSize: 16, minWidth: 20, textAlign: 'center' },
});
