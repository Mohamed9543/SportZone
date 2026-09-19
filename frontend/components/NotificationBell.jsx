import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { fetchNotifications, markAllNotificationsRead, markNotificationRead } from '../lib/services';
import { useLayout } from './Layout';
import { dateLocale } from '../lib/format';

const POLL_INTERVAL = 30000;

// Cloche de notifications de la Navbar : badge non-lus, liste, « Tout marquer comme lu », rafraîchie toutes les 30 s.
export default function NotificationBell() {
  const { t } = useTranslation();
  const router = useRouter();
  const { isWide } = useLayout();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await fetchNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // silencieux : ne bloque pas la navbar
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [load]);

  const clickNotification = async (n) => {
    if (!n.read) {
      try {
        await markNotificationRead(n._id);
        setNotifications((prev) => prev.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch { /* non bloquant */ }
    }
    setOpen(false);
    if (n.link) router.navigate(n.link);
  };

  const markAll = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch { /* non bloquant */ }
  };

  return (
    <>
      <Pressable onPress={() => { setOpen((o) => !o); load(); }} hitSlop={6} style={styles.bell}>
        <Ionicons name="notifications-outline" size={20} color="#d1d5db" />
        {unreadCount > 0 && (
          <LinearGradient colors={['#ef4444', '#db2777']} style={styles.badge}>
            <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
          </LinearGradient>
        )}
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <Pressable style={[styles.panel, isWide ? { alignSelf: 'flex-end', marginRight: 24, marginTop: 80 } : { alignSelf: 'center', marginTop: 70 }]} onPress={() => {}}>
            <View style={styles.head}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>{t('notif.title')}</Text>
              {unreadCount > 0 && (
                <Pressable onPress={markAll}><Text style={{ color: '#60a5fa', fontSize: 12 }}>{t('notif.markAll')}</Text></Pressable>
              )}
            </View>
            {notifications.length === 0 ? (
              <Text style={{ padding: 24, textAlign: 'center', color: '#6b7280', fontSize: 14 }}>{t('notif.none')}</Text>
            ) : (
              <ScrollView style={{ maxHeight: 384 }}>
                {notifications.map((n) => (
                  <Pressable key={n._id} onPress={() => clickNotification(n)} style={[styles.item, !n.read && { backgroundColor: 'rgba(59,130,246,0.05)' }]}>
                    {!n.read && <View style={styles.dot} />}
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: '#fff', fontSize: 14, fontWeight: '500' }} numberOfLines={1}>{n.title}</Text>
                      <Text style={{ color: '#9ca3af', fontSize: 12, marginTop: 2 }} numberOfLines={2}>{n.message}</Text>
                      <Text style={{ color: '#4b5563', fontSize: 10, marginTop: 4 }}>{new Date(n.createdAt).toLocaleString(dateLocale())}</Text>
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  bell: { padding: 10, backgroundColor: 'rgba(17,24,39,0.8)', borderRadius: 24, borderWidth: 1, borderColor: '#1f2937', alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -4, right: -4, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  panel: { width: 320, maxWidth: '92%', backgroundColor: 'rgba(17,24,39,0.98)', borderWidth: 1, borderColor: '#1f2937', borderRadius: 16, overflow: 'hidden' },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#1f2937' },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(31,41,55,0.5)' },
  dot: { width: 8, height: 8, marginTop: 6, borderRadius: 4, backgroundColor: '#3b82f6' },
});
