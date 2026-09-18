import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShop } from '../context/ShopContext';

// Reproduit la Navbar du site : logo "SZ" en dégradé bleu→violet, nom en dégradé, panier avec pastille.
const Navbar = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cartCount } = useShop();

  return (
    <View style={[styles.nav, { paddingTop: insets.top + 10 }]}>
      <Pressable style={styles.brand} onPress={() => router.navigate('/')}>
        <LinearGradient colors={['#3b82f6', '#9333ea']} style={styles.logo}>
          <View style={styles.logoInner}>
            <Text style={styles.logoText}>SZ</Text>
          </View>
        </LinearGradient>
        <MaskedView maskElement={<Text style={styles.name}>SportZone</Text>}>
          <LinearGradient colors={['#60a5fa', '#c084fc', '#f472b6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Text style={[styles.name, { opacity: 0 }]}>SportZone</Text>
          </LinearGradient>
        </MaskedView>
      </Pressable>

      <Pressable onPress={() => router.navigate('/cart')} style={styles.cartBtn} hitSlop={8}>
        <Ionicons name="cart-outline" size={24} color="#d1d5db" />
        {cartCount > 0 && (
          <LinearGradient colors={['#ef4444', '#db2777']} style={styles.badge}>
            <Text style={styles.badgeText}>{cartCount > 99 ? '99+' : cartCount}</Text>
          </LinearGradient>
        )}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  nav: {
    backgroundColor: 'rgba(0,0,0,0.95)', borderBottomWidth: 1, borderBottomColor: 'rgba(59,130,246,0.3)',
    paddingHorizontal: 16, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  logoInner: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  logoText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  name: { fontSize: 26, fontWeight: '900', letterSpacing: -0.5, color: '#000' },
  cartBtn: { padding: 10, backgroundColor: 'rgba(17,24,39,0.8)', borderRadius: 24, borderWidth: 1, borderColor: '#1f2937' },
  badge: { position: 'absolute', top: -6, right: -6, minWidth: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
});

export default Navbar;
