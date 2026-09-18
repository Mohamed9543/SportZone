import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import api, { errorMessage } from '../lib/api';
import { useShop } from '../context/ShopContext';
import { AuthButton, AuthError, AuthInput, AuthScreen } from '../components/AuthCard';

export default function Login() {
  const router = useRouter();
  const { login } = useShop();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!email) return setError('Email requis');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Format email invalide');
    if (!password) return setError('Mot de passe requis');
    if (password.length < 6) return setError('Le mot de passe doit contenir au moins 6 caractères');
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/login', { email: email.trim(), password });
      if (data.token && data.user) await login(data.user, data.token);
      router.canGoBack() ? router.back() : router.replace('/');
    } catch (e) {
      setError(errorMessage(e, 'Erreur lors de la connexion. Veuillez réessayer.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen subtitle="Connectez-vous à votre compte">
      <AuthError title="Erreur de connexion" message={error} />
      <AuthInput value={email} onChangeText={setEmail} placeholder="Email" keyboardType="email-address" autoComplete="email" editable={!loading} />
      <AuthInput value={password} onChangeText={setPassword} placeholder="Mot de passe" secure autoComplete="password" editable={!loading} onSubmitEditing={submit} />
      <View style={{ height: 12 }} />
      <AuthButton title="Se connecter" loading={loading} onPress={submit} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 32 }}>
        <Text style={{ color: '#94a3b8', fontSize: 14 }}>Pas encore de compte ?</Text>
        <Link href="/signup" replace style={{ color: '#3b82f6', fontWeight: '600', fontSize: 14 }}>S'inscrire</Link>
      </View>
    </AuthScreen>
  );
}
