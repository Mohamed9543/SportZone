import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { GRADIENT_BTN } from '../lib/theme';

const Badge = ({ icon, color, label }) => (
  <View style={styles.badge}>
    <Ionicons name={icon} size={18} color={color} />
    <Text style={styles.badgeText}>{label}</Text>
  </View>
);

const Column = ({ title, children }) => (
  <View style={{ marginBottom: 36 }}>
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
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const nav = [
    [t('nav.home'), '/'],
    [t('nav.shop'), '/shop'],
    [t('footer.categories'), '/shop'],
    [t('footer.newArrivals'), '/shop'],
    [t('nav.promotions'), '/shop'],
  ];
  const support = [t('footer.contactUs'), t('footer.faq'), t('footer.shipping'), t('footer.returns'), t('footer.orderTracking')];
  const socials = ['logo-facebook', 'logo-instagram', 'logo-twitter', 'logo-linkedin', 'logo-youtube'];

  return (
    <View style={styles.footer}>
      <LinearGradient colors={['rgba(30,58,138,0.3)', 'rgba(88,28,135,0.3)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.newsletter}>
        <Text style={styles.nlTitle}>{t('footer.newsletterTitle')}</Text>
        <Text style={{ color: '#d1d5db', marginTop: 6, marginBottom: 18 }}>{t('footer.newsletterSubtitle')}</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder={t('footer.emailPlaceholder')}
          placeholderTextColor="#9ca3af"
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.nlInput}
        />
        <Pressable onPress={() => email.includes('@') && setSubscribed(true)} style={{ marginTop: 12 }}>
          <LinearGradient colors={GRADIENT_BTN} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.nlBtn}>
            <Text style={styles.nlBtnText}>{subscribed ? '✓' : t('footer.subscribe')}</Text>
          </LinearGradient>
        </Pressable>
      </LinearGradient>

      <View style={{ padding: 24 }}>
        {/* Marque */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 }}>
          <LinearGradient colors={GRADIENT_BTN} style={styles.logo}>
            <View style={styles.logoInner}><Text style={styles.logoText}>SZ</Text></View>
          </LinearGradient>
          <View>
            <MaskedView maskElement={<Text style={styles.brand}>SportZone</Text>}>
              <LinearGradient colors={['#60a5fa', '#c084fc', '#f472b6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Text style={[styles.brand, { opacity: 0 }]}>SportZone</Text>
              </LinearGradient>
            </MaskedView>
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

        <View style={{ height: 40 }} />

        <Column title={t('footer.navigation')}>
          {nav.map(([label, href]) => (
            <Pressable key={label} onPress={() => router.navigate(href)}><Text style={styles.link}>{label}</Text></Pressable>
          ))}
        </Column>

        <Column title={t('footer.support')}>
          {support.map((label) => <Text key={label} style={styles.link}>{label}</Text>)}
        </Column>

        <Column title={t('footer.contact')}>
          <ContactItem icon="call-outline" color="#60a5fa" bg="rgba(30,58,138,0.3)" label={t('footer.phoneLabel')} value="+216 29 21 07 27" />
          <ContactItem icon="mail-outline" color="#c084fc" bg="rgba(88,28,135,0.3)" label={t('footer.emailLabel')} value="contact@sportzone.com" />
          <ContactItem icon="location-outline" color="#4ade80" bg="rgba(20,83,45,0.3)" label={t('footer.addressLabel')} value={t('footer.addressValue')} />

          <Text style={styles.follow}>{t('footer.followUs')}</Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {socials.map((s) => (
              <Pressable key={s} style={styles.social} onPress={() => Linking.openURL('https://sportzone.com').catch(() => {})}>
                <Ionicons name={s} size={20} color="#d1d5db" />
              </Pressable>
            ))}
          </View>
        </Column>

        <View style={styles.bottom}>
          <Text style={styles.copy}>© {new Date().getFullYear()} <Text style={{ color: '#60a5fa', fontWeight: '600' }}>SportZone</Text>. {t('footer.rights')}</Text>
          <Text style={[styles.copy, { marginTop: 6 }]}>{t('footer.designedWith')} <Ionicons name="heart-outline" size={14} color="#f87171" /> {t('footer.forAthletes')}</Text>

          <View style={styles.legal}>
            {[t('footer.privacy'), t('footer.terms'), t('footer.cookies'), t('footer.legal')].map((l) => (
              <Text key={l} style={styles.copy}>{l}</Text>
            ))}
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 }}>
            <Text style={styles.copy}>{t('footer.securePaymentLabel')}</Text>
            {['card-outline', 'globe-outline', 'shield-outline'].map((i) => (
              <View key={i} style={styles.pay}><Ionicons name={i} size={22} color="#d1d5db" /></View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: { backgroundColor: '#0b0f19', borderTopWidth: 1, borderTopColor: '#1f2937' },
  newsletter: { padding: 24, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#1f2937' },
  nlTitle: { color: '#fff', fontSize: 24, fontWeight: '700' },
  nlInput: { backgroundColor: 'rgba(31,41,55,0.5)', borderWidth: 1, borderColor: '#374151', borderRadius: 12, paddingHorizontal: 20, paddingVertical: 13, color: '#fff' },
  nlBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  nlBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  logo: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  logoInner: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  logoText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  brand: { fontSize: 34, fontWeight: '800', color: '#000' },
  desc: { color: '#d1d5db', fontSize: 17, lineHeight: 26 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 24 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: 'rgba(31,41,55,0.5)', borderRadius: 12, borderWidth: 1, borderColor: '#374151', width: '47.5%' },
  badgeText: { color: '#fff', fontSize: 13, fontWeight: '500', flexShrink: 1 },
  colTitle: { color: '#fff', fontSize: 20, fontWeight: '700', paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#374151', marginBottom: 18 },
  link: { color: '#9ca3af', fontSize: 16, paddingVertical: 8, paddingLeft: 12 },
  contactItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, marginBottom: 18 },
  contactIcon: { padding: 8, borderRadius: 8 },
  follow: { color: '#d1d5db', fontSize: 18, fontWeight: '600', marginTop: 14, marginBottom: 14 },
  social: { padding: 12, backgroundColor: 'rgba(31,41,55,0.5)', borderRadius: 12, borderWidth: 1, borderColor: '#374151' },
  bottom: { borderTopWidth: 1, borderTopColor: '#1f2937', paddingTop: 24, marginTop: 4, paddingBottom: 60 },
  copy: { color: '#9ca3af', fontSize: 14 },
  legal: { flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginVertical: 18 },
  pay: { padding: 8, backgroundColor: '#1f2937', borderRadius: 8 },
});

export default Footer;
