import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useShop } from '../../context/ShopContext';
import { Button, Card, Chip } from '../../components/ui';
import { SUPPORTED_LANGUAGES, setLanguage } from '../../lib/i18n';
import { colors } from '../../lib/theme';

const LANG_LABELS = { fr: 'Français', en: 'English', ar: 'العربية', tn: 'تونسي' };

export default function Account() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { user, logout } = useShop();

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16 }}>
      {user ? (
        <>
          <Card style={{ alignItems: 'center', marginBottom: 16 }}>
            <View style={styles.avatar}>
              <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800' }}>{(user.firstName || '?')[0].toUpperCase()}</Text>
            </View>
            <Text style={styles.name}>{user.firstName} {user.lastName}</Text>
            <Text style={{ color: colors.muted }}>{user.email}</Text>
            {user.phone ? <Text style={{ color: colors.muted }}>{user.phone}</Text> : null}
          </Card>
          <Pressable style={styles.item} onPress={() => router.push('/orders')}>
            <Ionicons name="receipt-outline" size={22} color={colors.primary} />
            <Text style={styles.itemText}>{t('nav.orders')}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
          <View style={{ height: 12 }} />
          <Button title={t('nav.logout')} variant="danger" onPress={logout} />
        </>
      ) : (
        <Card style={{ alignItems: 'center', gap: 12 }}>
          <Text style={styles.name}>Bienvenue sur SportZone</Text>
          <Text style={{ color: colors.muted, textAlign: 'center' }}>Connectez-vous pour suivre vos commandes.</Text>
          <Button title={t('nav.login')} onPress={() => router.push('/login')} style={{ alignSelf: 'stretch' }} />
          <Button title={t('nav.signup')} variant="outline" onPress={() => router.push('/signup')} style={{ alignSelf: 'stretch' }} />
        </Card>
      )}

      <Text style={styles.section}>Langue</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 }}>
        {SUPPORTED_LANGUAGES.map((l) => (
          <Chip key={l} label={LANG_LABELS[l]} active={i18n.language === l} onPress={() => setLanguage(l)} />
        ))}
      </View>
      <Text style={{ color: colors.muted, fontSize: 12, marginTop: 8 }}>
        Le sens de lecture (arabe/tunisien) s'applique au prochain redémarrage de l'application.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  name: { color: colors.text, fontSize: 19, fontWeight: '700', marginBottom: 2 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 14 },
  itemText: { flex: 1, color: colors.text, fontWeight: '600' },
  section: { color: colors.text, fontSize: 17, fontWeight: '700', marginTop: 28, marginBottom: 12 },
});
