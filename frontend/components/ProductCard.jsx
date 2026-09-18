import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { resolveImageUrl } from '../lib/api';
import { colors, formatPrice } from '../lib/theme';

export const productImage = (p) => resolveImageUrl(p.images?.[0]?.url || p.image);

const ProductCard = ({ product, width }) => {
  const router = useRouter();
  const id = product._id || product.id;
  const onSale = product.compareAtPrice > product.price;
  return (
    <Pressable style={[styles.card, width && { width }]} onPress={() => router.push(`/product/${id}`)}>
      <View>
        <Image source={{ uri: productImage(product) }} style={styles.img} contentFit="cover" transition={150} />
        {onSale ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>-{Math.round((1 - product.price / product.compareAtPrice) * 100)}%</Text>
          </View>
        ) : null}
      </View>
      <View style={{ padding: 10 }}>
        <Text style={styles.brand}>{product.brand}</Text>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
          <Ionicons name="star" size={12} color={colors.warning} />
          <Text style={styles.rating}> {(product.rating || 0).toFixed(1)}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 6 }}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          {onSale ? <Text style={styles.old}>{formatPrice(product.compareAtPrice)}</Text> : null}
        </View>
        {product.stock === 0 ? <Text style={styles.out}>Rupture de stock</Text> : null}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  img: { width: '100%', aspectRatio: 1, backgroundColor: colors.card2 },
  badge: { position: 'absolute', top: 8, left: 8, backgroundColor: colors.danger, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  brand: { color: colors.muted, fontSize: 11, textTransform: 'uppercase' },
  name: { color: colors.text, fontWeight: '600', marginTop: 2, minHeight: 36 },
  rating: { color: colors.muted, fontSize: 12 },
  price: { color: colors.text, fontWeight: '700', fontSize: 15 },
  old: { color: colors.muted, textDecorationLine: 'line-through', marginLeft: 6, fontSize: 12 },
  out: { color: colors.danger, fontSize: 11, marginTop: 4 },
});

export default ProductCard;
