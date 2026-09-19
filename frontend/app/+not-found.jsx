import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

// Page 404 du site : gros « 404 » en filigrane, message et retour à l'accueil.
export default function NotFound() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <LinearGradient colors={['#f3f4f6', '#d1d5db']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: 120, fontWeight: '800', color: 'rgba(37,99,235,0.2)', marginBottom: 16 }}>404</Text>
        <Text style={{ fontSize: 34, fontWeight: '700', color: '#1f2937', marginBottom: 24, textAlign: 'center' }}>{t('nf.title')}</Text>
        <Text style={{ fontSize: 18, color: '#4b5563', marginBottom: 40, textAlign: 'center' }}>{t('nf.text')}</Text>
        <Pressable onPress={() => router.replace('/')} style={{ backgroundColor: '#2563eb', paddingHorizontal: 32, paddingVertical: 16, borderRadius: 8 }}>
          <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>{t('nf.home')}</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}
