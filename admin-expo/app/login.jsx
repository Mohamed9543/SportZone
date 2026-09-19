import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAdminAuth } from '../src/context/AdminAuthContext';
import { C, rgba } from '../src/constants/theme';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAdminAuth();
  const router = useRouter();

  const handleSubmit = async () => {
    setError('');
    if (!email.trim() || !password) return setError('Erreur de connexion');
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.replace('/');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={C.loginBg} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <View style={{ alignItems: 'center', marginBottom: 32 }}>
              <LinearGradient colors={C.blueGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.logo}>
                <Feather name="shield" size={32} color="#fff" />
              </LinearGradient>
              <Text style={styles.title}>Console Admin</Text>
              <Text style={styles.subtitle}>SportZone</Text>
            </View>

            {error ? (
              <View style={styles.error}><Text style={{ color: C.red400, fontSize: 14 }}>{error}</Text></View>
            ) : null}

            <View style={{ gap: 20 }}>
              <View>
                <View style={styles.labelRow}><Feather name="mail" size={14} color={C.gray400} /><Text style={styles.label}>Email</Text></View>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="admin@sportzone.com"
                  placeholderTextColor={C.gray500}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                />
              </View>
              <View>
                <View style={styles.labelRow}><Feather name="lock" size={14} color={C.gray400} /><Text style={styles.label}>Mot de passe</Text></View>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={C.gray500}
                  secureTextEntry
                  onSubmitEditing={handleSubmit}
                  style={styles.input}
                />
              </View>
              <Pressable onPress={handleSubmit} disabled={loading} style={{ opacity: loading ? 0.6 : 1 }}>
                <LinearGradient colors={C.blueGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btn}>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>{loading ? 'Connexion...' : 'Se connecter'}</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  card: { width: '100%', maxWidth: 448, backgroundColor: C.gray800, borderWidth: 1, borderColor: C.gray700, borderRadius: 16, padding: 32, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 25, elevation: 12 },
  logo: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { color: '#fff', fontSize: 24, fontWeight: '700' },
  subtitle: { color: C.gray400, fontSize: 14, marginTop: 4 },
  error: { marginBottom: 24, padding: 12, backgroundColor: rgba(C.red500, 0.1), borderWidth: 1, borderColor: rgba(C.red500, 0.3), borderRadius: 12 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  label: { color: C.gray400, fontSize: 14, fontWeight: '500' },
  input: { paddingHorizontal: 16, paddingVertical: 12, backgroundColor: C.gray900, borderWidth: 1, borderColor: C.gray700, borderRadius: 12, color: '#fff', fontSize: 16 },
  btn: { paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
});
