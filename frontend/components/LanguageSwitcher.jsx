import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, setLanguage } from '../lib/i18n';
import { useLayout } from './Layout';

// Sélecteur de langue de la Navbar : pastille « FR » + liste (fr / en / ar / tn).
const LanguageSwitcher = () => {
  const { i18n, t } = useTranslation();
  const { isWide } = useLayout();
  const [open, setOpen] = useState(false);
  const current = i18n.resolvedLanguage || i18n.language || 'fr';

  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={styles.btn}>
        <Ionicons name="language-outline" size={20} color="#d1d5db" />
        <Text style={styles.code}>{current.toUpperCase()}</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={() => setOpen(false)}>
          <View style={[styles.list, isWide ? { alignSelf: 'flex-end', marginRight: 200, marginTop: 84 } : { alignSelf: 'center', marginTop: 70 }]}>
            {SUPPORTED_LANGUAGES.map((lng) => (
              <Pressable
                key={lng}
                onPress={() => { setLanguage(lng); setOpen(false); }}
                style={[styles.item, current === lng && { backgroundColor: 'rgba(37,99,235,0.3)' }]}
              >
                <Text style={{ color: current === lng ? '#fff' : '#d1d5db', fontWeight: current === lng ? '600' : '400', fontSize: 14 }}>
                  {t(`language.${lng}`)}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, paddingHorizontal: 12, backgroundColor: 'rgba(17,24,39,0.8)', borderRadius: 24, borderWidth: 1, borderColor: '#1f2937' },
  code: { color: '#d1d5db', fontSize: 12, fontWeight: '800' },
  list: { width: 160, backgroundColor: 'rgba(17,24,39,0.98)', borderWidth: 1, borderColor: '#1f2937', borderRadius: 12, overflow: 'hidden' },
  item: { paddingHorizontal: 16, paddingVertical: 12 },
});

export default LanguageSwitcher;
