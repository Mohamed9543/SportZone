import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import Footer from '../../components/Footer';
import { Container, GradientText, useLayout } from '../../components/Layout';

const INFOS = [
  { icon: 'mail-outline', label: 'contact.email', value: 'contact@sportzone.com' },
  { icon: 'call-outline', label: 'contact.phone', value: '+33 1 76 50 20 25', ltr: true },
  { icon: 'location-outline', label: 'contact.address', value: 'contact.city', sub: 'contact.delivery', translateValue: true },
];

export default function Contact() {
  const { t } = useTranslation();
  const { isWide } = useLayout();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <ScrollView style={{ backgroundColor: '#000' }}>
      <Container style={{ paddingVertical: 48 }}>
        <View style={{ alignItems: 'center', marginBottom: 48 }}>
          <GradientText colors={['#60a5fa', '#a855f7']} style={styles.h1}>{t('contact.title')}</GradientText>
          <Text style={{ color: '#9ca3af', fontSize: 18, textAlign: 'center' }}>{t('contact.subtitle')}</Text>
        </View>

        <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 32, maxWidth: 1024, width: '100%', alignSelf: 'center' }}>
          <View style={[styles.card, { flex: 1 }]}>
            <Text style={styles.h2}>{t('contact.infos')}</Text>
            {INFOS.map((i) => (
              <View key={i.label} style={{ flexDirection: 'row', gap: 16, marginBottom: 22 }}>
                <LinearGradient colors={['#2563eb', '#9333ea']} style={styles.icon}><Ionicons name={i.icon} size={22} color="#fff" /></LinearGradient>
                <View>
                  <Text style={{ color: '#fff', fontWeight: '600' }}>{t(i.label)}</Text>
                  <Text style={{ color: '#9ca3af', fontSize: 17 }}>{i.translateValue ? t(i.value) : i.value}</Text>
                  {i.sub ? <Text style={{ color: '#6b7280', fontSize: 13, marginTop: 2 }}>{t(i.sub)}</Text> : null}
                </View>
              </View>
            ))}
          </View>

          <View style={[styles.card, { flex: 1 }]}>
            <Text style={styles.h2}>{t('contact.sendMessage')}</Text>
            <TextInput value={form.name} onChangeText={set('name')} placeholder={t('contact.yourName')} placeholderTextColor="#6b7280" style={styles.input} />
            <TextInput value={form.email} onChangeText={set('email')} placeholder={t('contact.yourEmail')} placeholderTextColor="#6b7280" keyboardType="email-address" autoCapitalize="none" style={styles.input} />
            <TextInput value={form.message} onChangeText={set('message')} placeholder={t('contact.yourMessage')} placeholderTextColor="#6b7280" multiline numberOfLines={5} style={[styles.input, { height: 130, textAlignVertical: 'top' }]} />
            <Pressable onPress={() => form.name && form.email && form.message && setSent(true)}>
              <LinearGradient colors={['#2563eb', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btn}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>{sent ? t('contact.sent') : t('contact.send')}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </Container>
      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 44, fontWeight: '800', marginBottom: 14 },
  h2: { color: '#fff', fontSize: 24, fontWeight: '700', marginBottom: 24 },
  card: { backgroundColor: 'rgba(17,24,39,0.8)', borderRadius: 20, padding: 32, borderWidth: 1, borderColor: '#1f2937' },
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  input: { backgroundColor: '#1f2937', borderWidth: 1, borderColor: '#374151', borderRadius: 12, paddingHorizontal: 20, paddingVertical: 15, color: '#fff', marginBottom: 16, fontSize: 16 },
  btn: { paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
});
