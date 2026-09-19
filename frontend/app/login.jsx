import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import api, { errorMessage } from '../lib/api';
import { googleLogin } from '../lib/authApi';
import { validateEmail } from '../lib/validation';
import { useShop } from '../context/ShopContext';
import GoogleButton from '../components/GoogleButton';
import { AuthButton, AuthDivider, AuthError, AuthInput, AuthNotice, AuthScreen } from '../components/AuthCard';

export default function Login() {
  const { t } = useTranslation();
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
    if (!password) return setError(t('val.passwordRequired'));
    if (password.length < 6) return setError(t('val.passwordMin', { min: 6 }));
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/login', { email: email.trim(), password });
      await finish(data);
    } catch (e) {
      setError(errorMessage(e, t('auth.loginError')));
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
      setError(errorMessage(e, t('google.loginError')));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthScreen subtitle={t('auth.loginSubtitle')}>
      <AuthNotice message={reset === '1' ? t('auth.resetDone') : ''} />
      <AuthError title={t('auth.loginErrorTitle')} message={error} />
      <AuthInput value={email} onChangeText={setEmail} placeholder={t('auth.emailPh')} keyboardType="email-address" autoComplete="email" editable={!loading} />
      <AuthInput value={password} onChangeText={setPassword} placeholder={t('auth.passwordPh')} secure autoComplete="password" editable={!loading} onSubmitEditing={submit} style={{ marginBottom: 12 }} />
      <View style={{ alignItems: 'flex-end', marginBottom: 20 }}>
        <Link href="/forgot-password" style={{ color: '#3b82f6', fontSize: 14 }}>{t('auth.forgot')}</Link>
      </View>
      <AuthButton title={t('auth.loginBtn')} loading={loading} onPress={submit} />
      <AuthDivider />
      <GoogleButton onIdToken={handleGoogleToken} onError={setError} disabled={loading || googleLoading} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 32 }}>
        <Text style={{ color: '#94a3b8', fontSize: 14 }}>{t('auth.noAccount')}</Text>
        <Link href="/signup" replace style={{ color: '#3b82f6', fontWeight: '600', fontSize: 14 }}>{t('auth.signupLink')}</Link>
      </View>
    </AuthScreen>
  );
}
