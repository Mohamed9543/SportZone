import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { cartKeyOf, useShop } from '../../context/ShopContext';
import { Button, Card, Empty, ErrorBox, Input, Row } from '../../components/ui';
import { errorMessage, resolveImageUrl } from '../../lib/api';
import { validateCoupon } from '../../lib/services';
import { colors, formatPrice } from '../../lib/theme';

const Line = ({ item, children }) => (
  <Card style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
    <Image source={{ uri: resolveImageUrl(item.image) }} style={styles.img} contentFit="cover" />
    <View style={{ flex: 1 }}>
      <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
      <Text style={{ color: colors.muted, fontSize: 12 }}>
        {[item.size && `Taille ${item.size}`, item.color].filter(Boolean).join(' · ')}
      </Text>
      <Text style={styles.price}>{formatPrice(item.price)}</Text>
      {children}
    </View>
  </Card>
);

export default function Cart() {
  const router = useRouter();
  const { cart, savedForLater, cartTotal, updateQuantity, removeFromCart, saveForLater, moveToCart, removeSavedForLater } = useShop();
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [applying, setApplying] = useState(false);

  const discount = coupon?.discountAmount || 0;

  const applyCoupon = async () => {
    if (!code.trim()) return;
    setApplying(true);
    setCouponError('');
    try {
      const res = await validateCoupon(code.trim(), cartTotal);
      setCoupon({ code: res.coupon.code, discountAmount: res.discountAmount });
    } catch (e) {
      setCoupon(null);
      setCouponError(errorMessage(e, 'Code promo invalide'));
    } finally {
      setApplying(false);
    }
  };

  if (cart.length === 0 && savedForLater.length === 0) {
    return (
      <Empty
        title="Votre panier est vide"
        subtitle="Ajoutez des produits depuis la boutique."
        action={<Button title="Explorer la boutique" onPress={() => router.push('/shop')} style={{ alignSelf: 'stretch' }} />}
      />
    );
  }

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      {cart.map((item) => {
        const key = cartKeyOf(item);
        return (
          <Line key={key} item={item}>
            <View style={styles.actions}>
              <View style={styles.qty}>
                <Pressable hitSlop={8} onPress={() => updateQuantity(key, item.quantity - 1)}><Ionicons name="remove" size={20} color="#fff" /></Pressable>
                <Text style={styles.qtyText}>{item.quantity}</Text>
                <Pressable hitSlop={8} onPress={() => updateQuantity(key, item.quantity + 1)}><Ionicons name="add" size={20} color="#fff" /></Pressable>
              </View>
              <Pressable onPress={() => saveForLater(key)}><Text style={{ color: colors.primary, fontSize: 12 }}>Pour plus tard</Text></Pressable>
              <Pressable onPress={() => removeFromCart(key)}><Ionicons name="trash-outline" size={20} color={colors.danger} /></Pressable>
            </View>
          </Line>
        );
      })}

      {cart.length > 0 && (
        <Card style={{ marginTop: 4 }}>
          <Input label="Code promo" value={code} onChangeText={setCode} autoCapitalize="characters" placeholder="SPORT10" style={{ marginBottom: 8 }} />
          <ErrorBox message={couponError} />
          <Button title="Appliquer" variant="outline" onPress={applyCoupon} loading={applying} />
          <View style={{ height: 14 }} />
          <Row label="Sous-total" value={formatPrice(cartTotal)} />
          {discount > 0 && <Row label={`Réduction (${coupon.code})`} value={`-${formatPrice(discount)}`} color={colors.success} />}
          <Row label="Total (hors livraison/TVA)" value={formatPrice(Math.max(0, cartTotal - discount))} bold />
          <View style={{ height: 14 }} />
          <Button
            title="Passer la commande"
            onPress={() => router.push({ pathname: '/checkout', params: coupon ? { couponCode: coupon.code, couponDiscount: String(coupon.discountAmount) } : {} })}
          />
        </Card>
      )}

      {savedForLater.length > 0 && (
        <View style={{ marginTop: 24 }}>
          <Text style={styles.section}>Enregistrés pour plus tard</Text>
          {savedForLater.map((item) => {
            const key = cartKeyOf(item);
            return (
              <Line key={key} item={item}>
                <View style={styles.actions}>
                  <Pressable onPress={() => moveToCart(key)}><Text style={{ color: colors.primary }}>Remettre au panier</Text></Pressable>
                  <Pressable onPress={() => Alert.alert('Supprimer', 'Retirer cet article ?', [{ text: 'Annuler' }, { text: 'Supprimer', style: 'destructive', onPress: () => removeSavedForLater(key) }])}>
                    <Ionicons name="trash-outline" size={20} color={colors.danger} />
                  </Pressable>
                </View>
              </Line>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  img: { width: 80, height: 80, borderRadius: 12, backgroundColor: colors.card2 },
  name: { color: colors.text, fontWeight: '600' },
  price: { color: colors.text, fontWeight: '700', marginTop: 4 },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  qty: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card2, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  qtyText: { color: '#fff', fontWeight: '700', minWidth: 18, textAlign: 'center' },
  section: { color: colors.text, fontSize: 17, fontWeight: '700', marginBottom: 12 },
});
