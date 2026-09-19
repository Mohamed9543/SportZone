import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { C, SIDEBAR_WIDTH, W, rgba } from '../../constants/theme';

// Mêmes entrées, mêmes emojis, même ordre que la Sidebar de l'Admin web.
export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/add', label: 'Add Items', icon: '➕' },
  { to: '/list', label: 'List Items', icon: '📋' },
  { to: '/orders', label: 'Orders', icon: '🛒' },
  { to: '/users', label: 'Users', icon: '👥' },
  { to: '/coupons', label: 'Coupons', icon: '🏷️' },
  { to: '/reviews', label: 'Reviews', icon: '🚩' },
  { to: '/stores', label: 'Stores', icon: '🏬' },
  { to: '/bundles', label: 'Bundles', icon: '📦' },
  { to: '/returns', label: 'Returns', icon: '↩️' },
];

export default function Sidebar({ onNavigate }) {
  const { admin, logout } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await logout();
    onNavigate?.();
    router.replace('/login');
  };

  return (
    <LinearGradient colors={C.sidebarBg} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={styles.sidebar}>
      <View style={styles.header}>
        <Text style={styles.brand}>SportZone</Text>
        <Text style={styles.sub}>ADMIN PANEL</Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ marginTop: 32, paddingHorizontal: 24 }}>
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.to;
          const inner = (
            <>
              <Text style={styles.icon}>{item.icon}</Text>
              <Text style={[styles.label, { color: active ? '#fff' : C.gray300 }]}>{item.label}</Text>
            </>
          );
          return (
            <Pressable key={item.to} onPress={() => { onNavigate?.(); router.navigate(item.to); }} style={{ marginBottom: 12 }}>
              {active ? (
                <LinearGradient colors={C.purpleBlue} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.item, styles.itemActive]}>{inner}</LinearGradient>
              ) : (
                <View style={styles.item}>{inner}</View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        {admin ? <Text style={styles.name} numberOfLines={1}>{admin.firstName} {admin.lastName}</Text> : null}
        <Pressable onPress={handleLogout} style={styles.logout}>
          <Text style={{ color: C.red400, fontWeight: '500', fontSize: 16 }}>🚪 Déconnexion</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  sidebar: { width: SIDEBAR_WIDTH, height: '100%', borderRightWidth: 1, borderRightColor: W(0.1) },
  header: { padding: 32, borderBottomWidth: 1, borderBottomColor: W(0.1) },
  brand: { color: '#fff', fontSize: 36, fontWeight: '900', letterSpacing: -1.8 },
  sub: { color: C.purple300, fontSize: 14, marginTop: 4, fontWeight: '500' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 20, paddingHorizontal: 28, paddingVertical: 20, borderRadius: 16 },
  itemActive: { shadowColor: C.purple500, shadowOpacity: 0.6, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 10 },
  icon: { fontSize: 30 },
  label: { fontSize: 18, fontWeight: '500', letterSpacing: 0.45 },
  footer: { padding: 24, borderTopWidth: 1, borderTopColor: W(0.1) },
  name: { color: C.gray400, fontSize: 14, marginBottom: 12 },
  logout: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: rgba(C.red600, 0.2), borderRadius: 12 },
});
