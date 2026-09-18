import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useShop } from '../context/ShopContext';
import { SUPPORTED_LANGUAGES, setLanguage } from '../lib/i18n';
import { fetchNotifications } from '../lib/services';

const Circle = ({ children, onPress }) => (
  <Pressable onPress={onPress} hitSlop={6} style={styles.circle}>{children}</Pressable>
);

const Badge = ({ value, colors = ['#ef4444', '#db2777'] }) => (
  <LinearGradient colors={colors} style={styles.badge}>
    <Text style={styles.badgeText}>{value > 99 ? '99+' : value}</Text>
  </LinearGradient>
);

// Navbar du site : logo « SZ » + nom en dégradé, langue, panier, cloche (notifications) et avatar.
const Navbar = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { i18n } = useTranslation();
  const { cartCount, user } = useShop();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return setUnread(0);
    fetchNotifications().then((d) => setUnread(d.unreadCount || 0)).catch(() => {});
  }, [user]);

  const nextLanguage = () => {
    const i = SUPPORTED_LANGUAGES.indexOf(i18n.language);
    setLanguage(SUPPORTED_LANGUAGES[(i + 1) % SUPPORTED_LANGUAGES.length]);
  };

  return (
    <View style={[styles.nav, { paddingTop: insets.top + 8 }]}>
      <Pressable style={styles.brand} onPress={() => router.navigate('/')}>
        <LinearGradient colors={['#3b82f6', '#9333ea']} style={styles.logo}>
          <View style={styles.logoInner}><Text style={styles.logoText}>SZ</Text></View>
        </LinearGradient>
        <MaskedView maskElement={<Text style={styles.name}>SportZone</Text>}>
          <LinearGradient colors={['#60a5fa', '#c084fc', '#f472b6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Text style={[styles.name, { opacity: 0 }]}>SportZone</Text>
          </LinearGradient>
        </MaskedView>
      </Pressable>

      <View style={styles.right}>
        <Pressable onPress={nextLanguage} style={[styles.circle, styles.lang]}>
          <Ionicons name="language-outline" size={16} color="#d1d5db" />
          <Text style={styles.langText}>{(i18n.language || 'fr').toUpperCase()}</Text>
        </Pressable>

        <Circle onPress={() => router.navigate('/cart')}>
          <Ionicons name="cart-outline" size={22} color="#d1d5db" />
          {cartCount > 0 && <Badge value={cartCount} />}
        </Circle>

        {user && (
          <Circle onPress={() => router.navigate('/orders')}>
            <Ionicons name="notifications-outline" size={20} color="#d1d5db" />
            {unread > 0 && <Badge value={unread} colors={['#ef4444', '#ef4444']} />}
          </Circle>
        )}

        {user ? (
          <Pressable onPress={() => router.navigate('/account')}>
            <LinearGradient colors={['#2563eb', '#7e22ce']} style={styles.avatar}>
              <Text style={styles.avatarText}>{(user.firstName?.[0] || user.email?.[0] || 'S').toUpperCase()}</Text>
            </LinearGradient>
          </Pressable>
        ) : (
          <Pressable onPress={() => router.push('/login')}>
            <LinearGradient colors={['#2563eb', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.login}>
              <Text style={styles.loginText}>Connexion</Text>
            </LinearGradient>
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  nav: {
    backgroundColor: 'rgba(0,0,0,0.95)', borderBottomWidth: 1, borderBottomColor: 'rgba(59,130,246,0.3)',
    paddingHorizontal: 12, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  logoInner: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  logoText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  name: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5, color: '#000' },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  circle: { padding: 8, backgroundColor: 'rgba(17,24,39,0.8)', borderRadius: 22, borderWidth: 1, borderColor: '#1f2937', alignItems: 'center', justifyContent: 'center' },
  lang: { flexDirection: 'row', gap: 4, paddingHorizontal: 10 },
  langText: { color: '#d1d5db', fontSize: 11, fontWeight: '800' },
  badge: { position: 'absolute', top: -6, right: -6, minWidth: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  login: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12 },
  loginText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#3b82f6' },
  avatarText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});

export default Navbar;
