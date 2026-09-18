import React from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Footer from '../../components/Footer';
import { Container, GradientText, cellWidth, useLayout } from '../../components/Layout';

const ITEMS = [
  { icon: 'people-outline', title: 'Communauté active', desc: 'Plus de 5000 clients satisfaits.' },
  { icon: 'barbell-outline', title: 'Équipement pro', desc: 'Matériel de qualité professionnelle garantie.' },
  { icon: 'ribbon-outline', title: 'Qualité premium', desc: 'Un contrôle strict avant chaque livraison.' },
  { icon: 'locate-outline', title: 'Performance', desc: 'Conçu pour les athlètes exigeants.' },
  { icon: 'flash-outline', title: 'Livraison rapide', desc: 'Expédition en 48h sur Tunis.' },
  { icon: 'ribbon-outline', title: 'Garantie 5 ans', desc: 'Le meilleur service après-vente.' },
];

export default function About() {
  const router = useRouter();
  const { isWide, isMedium, contentWidth } = useLayout();
  const cols = isWide ? 3 : isMedium ? 2 : 1;
  const w = cellWidth(Math.min(contentWidth, 896), cols, 32);

  return (
    <ScrollView style={{ backgroundColor: '#000' }}>
      <Container style={{ paddingVertical: 48 }}>
        <View style={{ alignItems: 'center', marginBottom: 56 }}>
          <GradientText colors={['#60a5fa', '#a855f7']} style={styles.h1}>Qui sommes-nous ?</GradientText>
          <Text style={styles.lead}>Une plateforme premium qui fournit du matériel de gym professionnel aux athlètes tunisiens.</Text>
        </View>

        <View style={{ maxWidth: 896, width: '100%', alignSelf: 'center' }}>
          <View style={{ alignItems: 'center', marginBottom: 64 }}>
            <View style={styles.vision}>
              <Ionicons name="globe-outline" size={22} color="#60a5fa" />
              <Text style={{ color: '#fff', fontWeight: '600', flexShrink: 1 }}>Une vision nouvelle pour le fitness en Tunisie</Text>
            </View>
            <Text style={styles.h2}>Moderniser l'équipement sportif</Text>
            <Text style={styles.body}>
              Notre objectif est simple : aider les athlètes et salles de sport à obtenir du matériel professionnel de qualité, avec un service client premium et une livraison rapide. SportZone est né pour créer un pont entre les fabricants internationaux et la communauté sportive tunisienne.
            </Text>
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 32 }}>
            {ITEMS.map((it, i) => (
              <View key={i} style={[styles.card, { width: w }]}>
                <LinearGradient colors={['rgba(37,99,235,0.2)', 'rgba(147,51,234,0.2)']} style={styles.iconWrap}>
                  <Ionicons name={it.icon} size={32} color="#60a5fa" />
                </LinearGradient>
                <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 10 }}>{it.title}</Text>
                <Text style={{ color: '#9ca3af', textAlign: 'center' }}>{it.desc}</Text>
              </View>
            ))}
          </View>

          <LinearGradient colors={['rgba(37,99,235,0.3)', 'rgba(147,51,234,0.3)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.final}>
            <Text style={[styles.h2, { fontSize: 28 }]}>Ensemble, développons la culture fitness en Tunisie</Text>
            <Text style={{ color: '#d1d5db', fontSize: 20, textAlign: 'center' }}>Merci de faire confiance à SportZone</Text>
            <Pressable onPress={() => router.navigate('/shop')} style={{ marginTop: 28 }}>
              <LinearGradient colors={['#2563eb', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.cta}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Découvrir la boutique</Text>
              </LinearGradient>
            </Pressable>
          </LinearGradient>
        </View>
      </Container>
      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 44, fontWeight: '800', marginBottom: 14, textAlign: 'center' },
  lead: { color: '#9ca3af', fontSize: 18, textAlign: 'center', maxWidth: 672 },
  vision: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 30, borderWidth: 1, borderColor: 'rgba(59,130,246,0.3)', backgroundColor: 'rgba(37,99,235,0.15)', marginBottom: 28 },
  h2: { color: '#fff', fontSize: 30, fontWeight: '700', textAlign: 'center', marginBottom: 20 },
  body: { color: '#9ca3af', fontSize: 18, lineHeight: 30, textAlign: 'center' },
  card: { backgroundColor: 'rgba(17,24,39,0.8)', borderRadius: 16, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(59,130,246,0.2)' },
  iconWrap: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  final: { marginTop: 64, borderRadius: 24, padding: 40, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(59,130,246,0.3)' },
  cta: { paddingHorizontal: 32, paddingVertical: 16, borderRadius: 12 },
});
