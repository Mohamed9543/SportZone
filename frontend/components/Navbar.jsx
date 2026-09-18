import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter, usePathname, useGlobalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useShop } from '../context/ShopContext';
import { SUPPORTED_LANGUAGES, setLanguage } from '../lib/i18n';
import { fetchNotifications } from '../lib/services';
import { GradientText, useLayout } from './Layout';

const Circle = ({ children, onPress }) => (
  <Pressable onPress={onPress} hitSlop={6} style={styles.circle}>{children}</Pressable>
);

const Badge = ({ value, colors = ['#ef4444', '#db2777'] }) => (
  <LinearGradient colors={colors} style={styles.badge}>
    <Text style={styles.badgeText}>{value > 99 ? '99+' : value}</Text>
  </LinearGradient>
);

// Navbar du site : logo « SZ » + nom en dégradé, liens (écrans larges), langue, panier, cloche, compte.
const Navbar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const { cartCount, user } = useShop();
  const { isWide, isMedium } = useLayout();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return setUnread(0);
    fetchNotifications().then((d) => setUnread(d.unreadCount || 0)).catch(() => {});
  }, [user]);

  const nextLanguage = () => {
    const i = SUPPORTED_LANGUAGES.indexOf(i18n.language);
    setLanguage(SUPPORTED_LANGUAGES[(i + 1) % SUPPORTED_LANGUAGES.length]);
  };

  const onSale = params.onSale === 'true';
  const links = [
    { label: t('nav.home'), icon: 'home-outline', go: () => router.navigate('/'), active: pathname === '/' },
    { label: t('nav.shop'), icon: 'storefront-outline', go: () => router.navigate('/shop'), active: pathname === '/shop' && !onSale },
    { label: t('nav.promotions'), icon: 'pricetag-outline', go: () => router.navigate({ pathname: '/shop', params: { onSale: 'true' } }), active: pathname === '/shop' && onSale, promo: true },
    { label: t('nav.about'), icon: 'information-circle-outline', go: () => router.navigate('/about'), active: pathname === '/about' },
    { label: t('nav.contact'), icon: 'call-outline', go: () => router.navigate('/contact'), active: pathname === '/contact' },
  ];

  return (
    <View style={[styles.nav, { paddingTop: insets.top + (isWide ? 16 : 8) }]}>
      <View style={[styles.row, { width: '100%', paddingHorizontal: isWide ? 24 : 12 }]}>
        <Pressable style={styles.brand} onPress={() => router.navigate('/')}>
          <LinearGradient colors={['#3b82f6', '#9333ea']} style={[styles.logo, isWide && styles.logoWide]}>
            <View style={[styles.logoInner, isWide && styles.logoInnerWide]}><Text style={[styles.logoText, isWide && { fontSize: 18 }]}>SZ</Text></View>
          </LinearGradient>
          {isMedium && <GradientText style={[styles.name, isWide && { fontSize: 32 }]}>SportZone</GradientText>}
        </Pressable>

        {isWide && (
          <View style={styles.links}>
            {links.map((l) => (
              <Pressable key={l.label} onPress={l.go} style={styles.link}>
                <Ionicons name={l.icon} size={20} color={l.promo ? '#f87171' : l.active ? '#60a5fa' : '#d1d5db'} />
                <Text style={[styles.linkText, l.promo ? { color: '#f87171' } : l.active && { color: '#60a5fa' }]}>{l.label}</Text>
              </Pressable>
            ))}
          </View>
        )}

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
            <Pressable onPress={() => router.navigate('/account')} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <LinearGradient colors={['#2563eb', '#7e22ce']} style={styles.avatar}>
                <Text style={styles.avatarText}>{(user.firstName?.[0] || user.email?.[0] || 'S').toUpperCase()}</Text>
              </LinearGradient>
              {isWide && <Text style={styles.userName}>{user.firstName || user.email?.split('@')[0] || t('nav.athlete')}</Text>}
            </Pressable>
          ) : (
            <Pressable onPress={() => router.push('/login')}>
              <LinearGradient colors={['#2563eb', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.login, isWide && { paddingHorizontal: 32, paddingVertical: 14 }]}>
                <Text style={[styles.loginText, isWide && { fontSize: 16 }]}>{t('nav.login')}</Text>
              </LinearGradient>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  nav: { backgroundColor: 'rgba(0,0,0,0.95)', borderBottomWidth: 1, borderBottomColor: 'rgba(59,130,246,0.3)', paddingBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  logoWide: { width: 54, height: 54, borderRadius: 27 },
  logoInner: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  logoInnerWide: { width: 44, height: 44, borderRadius: 22 },
  logoText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  name: { fontSize: 24, fontWeight: '900', letterSpacing: -0.5 },
  links: { flexDirection: 'row', alignItems: 'center', gap: 40 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  linkText: { color: '#d1d5db', fontSize: 18, fontWeight: '500' },
  right: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  circle: { padding: 10, backgroundColor: 'rgba(17,24,39,0.8)', borderRadius: 24, borderWidth: 1, borderColor: '#1f2937', alignItems: 'center', justifyContent: 'center' },
  lang: { flexDirection: 'row', gap: 4, paddingHorizontal: 12 },
  langText: { color: '#d1d5db', fontSize: 12, fontWeight: '800' },
  badge: { position: 'absolute', top: -6, right: -6, minWidth: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  login: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12 },
  loginText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#3b82f6' },
  avatarText: { color: '#fff', fontWeight: '800', fontSize: 17 },
  userName: { color: '#e5e7eb', fontSize: 18, fontWeight: '500' },
});

export default Navbar;
