import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import api, { errorMessage } from '../lib/api';
import { googleLogin } from '../lib/authApi';
import { validateEmail } from '../lib/validation';
import { useShop } from '../context/ShopContext';
import GoogleButton from '../components/GoogleButton';
import { AuthButton, AuthDivider, AuthError, AuthInput, AuthNotice, AuthScreen } from '../components/AuthCard';

export default function Login() {
  const router = useRouter();
  const { reset } = useLocalSearchParams();
  const { login } = useShop();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const finish = async (data) => {
    if (data.token && data.user) await login(data.user, data.token);
    router.canGoBack() ? router.back() : router.replace('/');
  };

  const submit = async () => {
    const emailError = validateEmail(email);
    if (emailError) return setError(emailError);
    if (!password) return setError('Mot de passe requis');
    if (password.length < 6) return setError('Le mot de passe doit contenir au moins 6 caractères');
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/login', { email: email.trim(), password });
      await finish(data);
    } catch (e) {
      setError(errorMessage(e, 'Erreur lors de la connexion. Veuillez réessayer.'));
    } finally {
      setLoading(false);
    }
  };

  // Google renvoie un jeton d'identité ; le backend le vérifie, trouve/crée le compte « user » et renvoie le JWT de l'application.
  const handleGoogleToken = async (idToken) => {
    setGoogleLoading(true);
    setError('');
    try {
      await finish(await googleLogin(idToken));
    } catch (e) {
      setError(errorMessage(e, 'Erreur lors de la connexion Google. Veuillez réessayer.'));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthScreen subtitle="Connectez-vous à votre compte">
      <AuthNotice message={reset === '1' ? 'Mot de passe mis à jour. Vous pouvez maintenant vous connecter.' : ''} />
      <AuthError title="Erreur de connexion" message={error} />
      <AuthInput value={email} onChangeText={setEmail} placeholder="Email" keyboardType="email-address" autoComplete="email" editable={!loading} />
      <AuthInput value={password} onChangeText={setPassword} placeholder="Mot de passe" secure autoComplete="password" editable={!loading} onSubmitEditing={submit} style={{ marginBottom: 12 }} />
      <View style={{ alignItems: 'flex-end', marginBottom: 20 }}>
        <Link href="/forgot-password" style={{ color: '#3b82f6', fontSize: 14 }}>Mot de passe oublié ?</Link>
      </View>
      <AuthButton title="Se connecter" loading={loading} onPress={submit} />
      <AuthDivider />
      <GoogleButton onIdToken={handleGoogleToken} onError={setError} disabled={loading || googleLoading} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 32 }}>
        <Text style={{ color: '#94a3b8', fontSize: 14 }}>Pas encore de compte ?</Text>
        <Link href="/signup" replace style={{ color: '#3b82f6', fontWeight: '600', fontSize: 14 }}>S'inscrire</Link>
      </View>
    </AuthScreen>
  );
}
