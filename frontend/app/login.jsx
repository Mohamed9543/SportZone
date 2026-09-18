import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import api, { errorMessage } from '../lib/api';
import { useShop } from '../context/ShopContext';
import { Button, ErrorBox, Input } from '../components/ui';
import { colors } from '../lib/theme';

export default function Login() {
  const router = useRouter();
  const { login } = useShop();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Format email invalide');
    if (password.length < 6) return setError('Le mot de passe doit contenir au moins 6 caractères');
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/login', { email: email.trim(), password });
      await login(data.user, data.token);
      router.canGoBack() ? router.back() : router.replace('/');
    } catch (e) {
      setError(errorMessage(e, 'Erreur lors de la connexion'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={{ color: colors.text, fontSize: 26, fontWeight: '800', marginBottom: 20 }}>Bon retour 👋</Text>
        <ErrorBox message={error} />
        <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" />
        <Input label="Mot de passe" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" />
        <Button title="Se connecter" onPress={submit} loading={loading} />
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20, gap: 6 }}>
          <Text style={{ color: colors.muted }}>Pas de compte ?</Text>
          <Link href="/signup" replace style={{ color: colors.primary, fontWeight: '600' }}>Créer un compte</Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
