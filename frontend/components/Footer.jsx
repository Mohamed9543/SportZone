import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { GRADIENT_BTN } from '../lib/theme';
import { Container, GradientText, useLayout } from './Layout';

const Badge = ({ icon, color, label }) => (
  <View style={styles.badge}>
    <Ionicons name={icon} size={18} color={color} />
    <Text style={styles.badgeText}>{label}</Text>
  </View>
);

const Column = ({ title, children, style }) => (
  <View style={[{ marginBottom: 36 }, style]}>
    <Text style={styles.colTitle}>{title}</Text>
    {children}
  </View>
);

const ContactItem = ({ icon, color, bg, label, value }) => (
  <View style={styles.contactItem}>
    <View style={[styles.contactIcon, { backgroundColor: bg }]}><Ionicons name={icon} size={18} color={color} /></View>
    <View>
      <Text style={{ color: '#9ca3af', fontSize: 13 }}>{label}</Text>
      <Text style={{ color: '#fff', fontWeight: '500' }}>{value}</Text>
    </View>
  </View>
);

// Footer du site : newsletter, marque + badges, Navigation / Support / Contact, réseaux, mentions.
const Footer = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { isWide } = useLayout();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const nav = [
    [t('nav.home'), '/'],
    [t('nav.shop'), '/shop'],
    [t('footer.categories'), '/shop'],
    [t('footer.newArrivals'), '/shop'],
    [t('nav.promotions'), '/promotions'],
  ];
  const support = [t('footer.contactUs'), t('footer.faq'), t('footer.shipping'), t('footer.returns'), t('footer.orderTracking')];
  const socials = ['logo-facebook', 'logo-instagram', 'logo-twitter', 'logo-linkedin', 'logo-youtube'];
  const row = isWide ? { flexDirection: 'row', gap: 48 } : {};

  return (
    <View style={styles.footer}>
      <LinearGradient colors={['rgba(30,58,138,0.3)', 'rgba(88,28,135,0.3)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.newsletter}>
        <Container style={isWide ? { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 32 } : undefined}>
          <View>
            <Text style={styles.nlTitle}>{t('footer.newsletterTitle')}</Text>
            <Text style={{ color: '#d1d5db', marginTop: 6, marginBottom: isWide ? 0 : 18 }}>{t('footer.newsletterSubtitle')}</Text>
          </View>
          <View style={isWide ? { flexDirection: 'row', gap: 16 } : undefined}>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder={t('footer.emailPlaceholder')}
              placeholderTextColor="#9ca3af"
              keyboardType="email-address"
              autoCapitalize="none"
              style={[styles.nlInput, isWide && { width: 320 }]}
            />
            <Pressable onPress={() => email.includes('@') && setSubscribed(true)} style={{ marginTop: isWide ? 0 : 12 }}>
              <LinearGradient colors={GRADIENT_BTN} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.nlBtn, isWide && { paddingHorizontal: 32 }]}>
                <Text style={styles.nlBtnText}>{subscribed ? '✓' : t('footer.subscribe')}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </Container>
      </LinearGradient>

      <Container style={{ paddingVertical: isWide ? 64 : 32 }}>
        <View style={row}>
          {/* Marque */}
          <View style={isWide ? { flex: 2 } : { marginBottom: 40 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 }}>
              <LinearGradient colors={GRADIENT_BTN} style={styles.logo}>
                <View style={styles.logoInner}><Text style={styles.logoText}>SZ</Text></View>
              </LinearGradient>
              <View>
                <GradientText style={styles.brand}>SportZone</GradientText>
                <Text style={{ color: '#9ca3af', fontSize: 13 }}>{t('footer.sloganSince')}</Text>
              </View>
            </View>
            <Text style={styles.desc}>{t('footer.brandDescription')}</Text>
            <View style={styles.badges}>
              <Badge icon="shield-outline" color="#4ade80" label={t('footer.badgeSecurePayment')} />
              <Badge icon="car-outline" color="#60a5fa" label={t('footer.badgeFastShipping')} />
              <Badge icon="headset-outline" color="#c084fc" label={t('footer.badgeSupport')} />
              <Badge icon="ribbon-outline" color="#facc15" label={t('footer.badgeWarranty')} />
            </View>
          </View>

          <Column title={t('footer.navigation')} style={isWide && { flex: 1 }}>
            {nav.map(([label, href]) => (
              <Pressable key={label} onPress={() => router.navigate(href)}><Text style={styles.link}>{label}</Text></Pressable>
            ))}
          </Column>

          <Column title={t('footer.support')} style={isWide && { flex: 1 }}>
            {support.map((label) => <Text key={label} style={styles.link}>{label}</Text>)}
          </Column>

          <Column title={t('footer.contact')} style={isWide && { flex: 1 }}>
            <ContactItem icon="call-outline" color="#60a5fa" bg="rgba(30,58,138,0.3)" label={t('footer.phoneLabel')} value="+216 29 21 07 27" />
            <ContactItem icon="mail-outline" color="#c084fc" bg="rgba(88,28,135,0.3)" label={t('footer.emailLabel')} value="contact@sportzone.com" />
            <ContactItem icon="location-outline" color="#4ade80" bg="rgba(20,83,45,0.3)" label={t('footer.addressLabel')} value={t('footer.addressValue')} />

            <Text style={styles.follow}>{t('footer.followUs')}</Text>
            <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
              {socials.map((s) => (
                <Pressable key={s} style={styles.social} onPress={() => Linking.openURL('https://sportzone.com').catch(() => {})}>
                  <Ionicons name={s} size={20} color="#d1d5db" />
                </Pressable>
              ))}
            </View>
          </Column>
        </View>

        <View style={[styles.bottom, isWide && { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 24, paddingBottom: 8 }]}>
          <View>
            <Text style={styles.copy}>© {new Date().getFullYear()} <Text style={{ color: '#60a5fa', fontWeight: '600' }}>SportZone</Text>. {t('footer.rights')}</Text>
            <Text style={[styles.copy, { marginTop: 8 }]}>{t('footer.designedWith')} <Ionicons name="heart-outline" size={14} color="#f87171" /> {t('footer.forAthletes')}</Text>
          </View>

          <View style={styles.legal}>
            {[t('footer.privacy'), t('footer.terms'), t('footer.cookies'), t('footer.legal')].map((l) => (
              <Text key={l} style={styles.copy}>{l}</Text>
            ))}
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Text style={styles.copy}>{t('footer.securePaymentLabel')}</Text>
            {['card-outline', 'globe-outline', 'shield-outline'].map((i) => (
              <View key={i} style={styles.pay}><Ionicons name={i} size={22} color="#d1d5db" /></View>
            ))}
          </View>
        </View>
      </Container>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: { backgroundColor: '#0b0f19', borderTopWidth: 1, borderTopColor: '#1f2937' },
  newsletter: { paddingVertical: 40, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#1f2937' },
  nlTitle: { color: '#fff', fontSize: 24, fontWeight: '700' },
  nlInput: { backgroundColor: 'rgba(31,41,55,0.5)', borderWidth: 1, borderColor: '#374151', borderRadius: 12, paddingHorizontal: 24, paddingVertical: 13, color: '#fff' },
  nlBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  nlBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  logo: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  logoInner: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  logoText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  brand: { fontSize: 38, fontWeight: '800' },
  desc: { color: '#d1d5db', fontSize: 18, lineHeight: 30, maxWidth: 520 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 28, maxWidth: 640 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: 'rgba(31,41,55,0.5)', borderRadius: 12, borderWidth: 1, borderColor: '#374151', flexGrow: 1, flexBasis: '45%' },
  badgeText: { color: '#fff', fontSize: 14, fontWeight: '500', flexShrink: 1 },
  colTitle: { color: '#fff', fontSize: 22, fontWeight: '700', paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: '#374151', marginBottom: 20 },
  link: { color: '#9ca3af', fontSize: 17, paddingVertical: 9, paddingLeft: 12 },
  contactItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, marginBottom: 20 },
  contactIcon: { padding: 9, borderRadius: 8 },
  follow: { color: '#d1d5db', fontSize: 19, fontWeight: '600', marginTop: 16, marginBottom: 14 },
  social: { padding: 13, backgroundColor: 'rgba(31,41,55,0.5)', borderRadius: 12, borderWidth: 1, borderColor: '#374151' },
  bottom: { borderTopWidth: 1, borderTopColor: '#1f2937', paddingTop: 32, marginTop: 24, paddingBottom: 60 },
  copy: { color: '#9ca3af', fontSize: 14 },
  legal: { flexDirection: 'row', flexWrap: 'wrap', gap: 24, marginVertical: 18 },
  pay: { padding: 9, backgroundColor: '#1f2937', borderRadius: 8 },
});

export default Footer;
