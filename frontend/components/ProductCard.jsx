import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../context/ShopContext';
import { resolveImageUrl } from '../lib/api';
import { colors } from '../lib/theme';

const FALLBACK = 'https://images.unsplash.com/photo-1536922246289-88c42f957773?w=800&auto=format&fit=crop&q=80';

export const productImage = (p) => resolveImageUrl(p.images?.[0]?.url || p.image) || FALLBACK;

const dt = (n) => `${Number(n || 0).toLocaleString('en-US')} DT`;

const Stars = ({ rating }) => {
  const full = Math.floor(rating);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Ionicons key={i} name="star" size={16} color={i < full || (i === full && rating % 1 >= 0.5) ? '#facc15' : '#4b5563'} />
      ))}
      <Text style={[styles.muted, { marginLeft: 4, fontSize: 13 }]}>({rating.toFixed(1)})</Text>
    </View>
  );
};

// Carte produit du site (composant Products) : badge Vedette / stock, pastille catégorie, description,
// étoiles, prix violet, boutons « Voir détails » et « + Panier », ligne « Marque ».
const ProductCard = ({ product, width }) => {
  const router = useRouter();
  const { addToCart } = useShop();
  const [added, setAdded] = useState(false);
  const id = product._id || product.id;
  const category = product.category || product.cat || 'Non catégorisé';
  const rating = product.rating || 4.5;
  const stock = product.stock ?? 0;

  const add = () => {
    if (stock <= 0) return;
    addToCart({ ...product, id, image: productImage(product) }, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <View style={[styles.card, width && { width }]}>
      <Pressable onPress={() => router.push(`/product/${id}`)}>
        <Image source={{ uri: productImage(product) }} style={styles.img} contentFit="cover" transition={150} />
        {product.isFeatured && (
          <LinearGradient colors={['#eab308', '#f97316']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.pill, { left: 12 }]}>
            <Text style={[styles.pillText, { color: '#000' }]}>⭐ Vedette</Text>
          </LinearGradient>
        )}
        {stock <= 0 ? (
          <View style={[styles.pill, { right: 12, backgroundColor: '#ef4444' }]}><Text style={styles.pillText}>Rupture</Text></View>
        ) : stock <= 5 ? (
          <View style={[styles.pill, { right: 12, backgroundColor: '#f97316' }]}><Text style={styles.pillText}>Stock limité</Text></View>
        ) : null}
      </Pressable>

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
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
          <Stars rating={rating} />
          <Text style={[styles.muted, { marginLeft: 8 }]}>({product.reviewsCount || 0} avis)</Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 12 }}>
          <Text style={styles.price}>{dt(product.price)}</Text>
          {product.compareAtPrice > product.price ? <Text style={styles.old}>{dt(product.compareAtPrice)}</Text> : null}
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable style={{ flex: 1 }} onPress={() => router.push(`/product/${id}`)}>
            <LinearGradient colors={['#9333ea', '#2563eb']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btn}>
              <Text style={styles.btnText}>Voir détails</Text>
            </LinearGradient>
          </Pressable>
          <Pressable onPress={add} disabled={stock <= 0} style={[styles.btn, styles.btnGhost, { flex: 1 }, stock <= 0 && { opacity: 0.5 }]}>
            <Text style={[styles.btnText, { color: '#e5e7eb' }]}>{stock <= 0 ? 'Indisponible' : added ? '✓ Ajouté' : '+ Panier'}</Text>
          </Pressable>
        </View>

        {product.brand ? (
          <View style={styles.brandRow}>
            <Text style={{ fontSize: 12, color: '#9ca3af' }}>Marque: <Text style={{ color: '#d1d5db', fontWeight: '500' }}>{product.brand}</Text></Text>
          </View>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: '#0d1322', borderRadius: 14, overflow: 'hidden' },
  img: { width: '100%', height: 200, backgroundColor: colors.card2 },
  pill: { position: 'absolute', top: 12, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14 },
  pillText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  catPill: { fontSize: 12, fontWeight: '500', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, backgroundColor: 'rgba(88,28,135,0.35)', color: '#d8b4fe', overflow: 'hidden' },
  name: { color: '#fff', fontSize: 19, fontWeight: '700', marginBottom: 8 },
  desc: { color: '#9ca3af', fontSize: 14, lineHeight: 21, marginBottom: 12, minHeight: 42 },
  muted: { color: colors.muted, fontSize: 12 },
  price: { color: '#c084fc', fontSize: 26, fontWeight: '700' },
  old: { color: colors.muted, textDecorationLine: 'line-through', marginLeft: 8, fontSize: 14 },
  btn: { paddingVertical: 10, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  btnGhost: { backgroundColor: '#1f2937', borderWidth: 1, borderColor: '#374151' },
  btnText: { color: '#fff', fontSize: 14, fontWeight: '500' },
  brandRow: { marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#1f2937' },
});

export default ProductCard;
