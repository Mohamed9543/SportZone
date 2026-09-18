import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { resolveImageUrl } from '../lib/api';
import { colors, formatPrice } from '../lib/theme';

const FALLBACK = 'https://images.unsplash.com/photo-1536922246289-88c42f957773?w=800&auto=format&fit=crop&q=80';

export const productImage = (p) => resolveImageUrl(p.images?.[0]?.url || p.image) || FALLBACK;

const Stars = ({ rating }) => {
  const full = Math.floor(rating);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Ionicons key={i} name="star" size={14} color={i < full || (i === full && rating % 1 >= 0.5) ? '#facc15' : '#4b5563'} />
      ))}
      <Text style={styles.muted}> ({rating.toFixed(1)})</Text>
    </View>
  );
};

// Carte produit : même structure que la carte du site (badge catégorie, stock, nom, description, étoiles, prix en DT).
const ProductCard = ({ product, width }) => {
  const router = useRouter();
  const id = product._id || product.id;
  const category = product.category || product.cat || 'Non catégorisé';
  const rating = product.rating || 4.5;
  const stock = product.stock ?? 0;

  return (
    <Pressable style={[styles.card, width && { width }]} onPress={() => router.push(`/product/${id}`)}>
      <View>
        <Image source={{ uri: productImage(product) }} style={styles.img} contentFit="cover" transition={150} />
        {product.isFeatured && (
          <View style={[styles.pill, { left: 12, backgroundColor: '#eab308' }]}>
            <Text style={[styles.pillText, { color: '#000' }]}>⭐ Vedette</Text>
          </View>
        )}
        {stock <= 0 ? (
          <View style={[styles.pill, { right: 12, backgroundColor: '#ef4444' }]}><Text style={styles.pillText}>Rupture</Text></View>
        ) : stock <= 5 ? (
          <View style={[styles.pill, { right: 12, backgroundColor: '#f97316' }]}><Text style={styles.pillText}>Stock limité</Text></View>
        ) : null}
      </View>

      <View style={{ padding: 16 }}>
        <View style={styles.between}>
          <Text style={styles.catPill}>{category}</Text>
          <Text style={{ fontSize: 12, color: stock > 0 ? '#4ade80' : '#f87171' }}>
            {stock > 0 ? `${stock} en stock` : 'Rupture de stock'}
          </Text>
        </View>
        <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
        <Text style={styles.desc} numberOfLines={2}>
          {product.shortDescription || (product.description ? `${product.description.substring(0, 100)}...` : 'Produit de qualité')}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
          <Stars rating={rating} />
          <Text style={[styles.muted, { marginLeft: 6 }]}>({product.reviewsCount || 0} avis)</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          {product.compareAtPrice > product.price ? <Text style={styles.old}>{formatPrice(product.compareAtPrice)}</Text> : null}
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 12, overflow: 'hidden' },
  img: { width: '100%', height: 192, backgroundColor: colors.card2 },
  pill: { position: 'absolute', top: 12, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14 },
  pillText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  catPill: { fontSize: 12, fontWeight: '500', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, backgroundColor: 'rgba(88,28,135,0.3)', color: '#d8b4fe', overflow: 'hidden' },
  name: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 8 },
  desc: { color: colors.muted, fontSize: 14, marginBottom: 12, minHeight: 40 },
  muted: { color: colors.muted, fontSize: 12 },
  price: { color: colors.purple, fontSize: 24, fontWeight: '700' },
  old: { color: colors.muted, textDecorationLine: 'line-through', marginLeft: 8, fontSize: 14 },
});

export default ProductCard;
