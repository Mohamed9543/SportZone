import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Sidebar from './Sidebar';
import { useAdminLayout } from '../common/ui';
import { C, SIDEBAR_WIDTH, W } from '../../constants/theme';

// Écran large : sidebar fixe à gauche (comme le Web). Mobile : même Sidebar dans un tiroir ouvert par un bouton menu.
export default function AdminLayout({ children }) {
  const { isDesktop } = useAdminLayout();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);

  if (isDesktop) {
    return (
      <View style={{ flex: 1, backgroundColor: C.adminBg[0] }}>
        {children}
        <View style={styles.fixed}><Sidebar /></View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.adminBg[0] }}>
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => setOpen(true)} hitSlop={10}><Feather name="menu" size={26} color="#fff" /></Pressable>
        <Text style={styles.brand}>SportZone</Text>
        <Text style={styles.sub}>ADMIN PANEL</Text>
      </View>
      <View style={{ flex: 1 }}>{children}</View>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <View style={{ width: Math.min(SIDEBAR_WIDTH, 320) }}><Sidebar onNavigate={() => setOpen(false)} /></View>
          <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' }} onPress={() => setOpen(false)} />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  fixed: { position: 'absolute', left: 0, top: 0, bottom: 0, width: SIDEBAR_WIDTH, zIndex: 50, elevation: 12, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 25 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: '#0f0f1e', borderBottomWidth: 1, borderBottomColor: W(0.1) },
  brand: { color: '#fff', fontSize: 22, fontWeight: '900', letterSpacing: -1 },
  sub: { color: C.purple300, fontSize: 12, fontWeight: '500', marginTop: 4 },
});
