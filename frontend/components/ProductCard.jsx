import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useShop } from '../context/ShopContext';
import { resolveImageUrl } from '../lib/api';
import { useTranslation } from 'react-i18next';
import { colors } from '../lib/theme';
import { dataLabel } from '../lib/labels';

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
  const { t } = useTranslation();
  const router = useRouter();
  const { addToCart } = useShop();
  const [added, setAdded] = useState(false);
  const id = product._id || product.id;
  const category = dataLabel(t, product.category || product.cat) || t('card.uncategorized');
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
            <Text style={[styles.pillText, { color: '#000' }]}>{t('card.featured')}</Text>
          </LinearGradient>
        )}
        {stock <= 0 ? (
          <View style={[styles.pill, { right: 12, backgroundColor: '#ef4444' }]}><Text style={styles.pillText}>{t('card.soldOut')}</Text></View>
        ) : stock <= 5 ? (
          <View style={[styles.pill, { right: 12, backgroundColor: '#f97316' }]}><Text style={styles.pillText}>{t('card.limited')}</Text></View>
        ) : null}
      </Pressable>

      <View style={{ padding: 16 }}>
        <View style={styles.between}>
          <Text style={styles.catPill}>{category}</Text>
          <Text style={{ fontSize: 12, color: stock > 0 ? '#4ade80' : '#f87171' }}>
            {stock > 0 ? t('shop.inStock', { count: stock }) : t('shop.outOfStock')}
          </Text>
        </View>
        <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
        <Text style={styles.desc} numberOfLines={2}>
          {product.shortDescription || (product.description ? `${product.description.substring(0, 100)}...` : t('card.quality'))}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
          <Stars rating={rating} />
          <Text style={[styles.muted, { marginLeft: 8 }]}>({t('pd.reviewsCount', { count: product.reviewsCount || 0 })})</Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 12 }}>
          <Text style={styles.price}>{dt(product.price)}</Text>
          {product.compareAtPrice > product.price ? <Text style={styles.old}>{dt(product.compareAtPrice)}</Text> : null}
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable style={{ flex: 1 }} onPress={() => router.push(`/product/${id}`)}>
            <LinearGradient colors={['#9333ea', '#2563eb']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btn}>
              <Text style={styles.btnText}>{t('card.details')}</Text>
            </LinearGradient>
          </Pressable>
          <Pressable onPress={add} disabled={stock <= 0} style={[styles.btn, styles.btnGhost, { flex: 1 }, stock <= 0 && { opacity: 0.5 }]}>
            <Text style={[styles.btnText, { color: '#e5e7eb' }]}>{stock <= 0 ? t('card.unavailable') : added ? t('card.added') : t('card.addCart')}</Text>
          </Pressable>
        </View>

        {product.brand ? (
          <View style={styles.brandRow}>
            <Text style={{ fontSize: 12, color: '#9ca3af' }}>{t('card.brand')} <Text style={{ color: '#d1d5db', fontWeight: '500' }}>{product.brand}</Text></Text>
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
