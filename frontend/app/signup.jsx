import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import api, { errorMessage } from '../lib/api';
import { useShop } from '../context/ShopContext';
import { AuthButton, AuthError, AuthInput, AuthScreen } from '../components/AuthCard';

export default function Signup() {
  const { t } = useTranslation();
  const router = useRouter();
  const { login } = useShop();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    if (!form.firstName.trim()) return t('auth.firstNameRequired');
    if (!form.lastName.trim()) return t('auth.lastNameRequired');
    if (!form.email.trim()) return t('auth.emailRequired');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return t('val.emailInvalid');
    if (!form.password) return t('val.passwordRequired');
    if (form.password.length < 6) return t('val.passwordMin', { min: 6 });
    if (form.password !== form.confirm) return t('val.passwordMismatch');
    return '';
  };

  const submit = async () => {
    const problem = validate();
    if (problem) return setError(problem);
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/register', {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        phone: form.phone,
      });
      if (data.token && data.user) await login(data.user, data.token);
      router.replace('/');
    } catch (e) {
      setError(errorMessage(e, t('auth.signupError')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen subtitle={t('auth.signupSubtitle')}>
      <AuthError message={error} />
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <AuthInput style={{ flex: 1 }} value={form.firstName} onChangeText={set('firstName')} placeholder={t('auth.firstNamePh')} autoCapitalize="words" editable={!loading} />
        <AuthInput style={{ flex: 1 }} value={form.lastName} onChangeText={set('lastName')} placeholder={t('auth.lastNamePh')} autoCapitalize="words" editable={!loading} />
      </View>
      <AuthInput value={form.email} onChangeText={set('email')} placeholder={t('auth.emailPh')} keyboardType="email-address" editable={!loading} />
      <AuthInput value={form.phone} onChangeText={set('phone')} placeholder={t('auth.phonePh')} keyboardType="phone-pad" editable={!loading} />
      <AuthInput value={form.password} onChangeText={set('password')} placeholder={t('auth.passwordPh')} secure editable={!loading} />
      <AuthInput value={form.confirm} onChangeText={set('confirm')} placeholder={t('auth.confirmPh')} secure editable={!loading} />
      <AuthButton title={t('auth.createAccount')} loading={loading} onPress={submit} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 32 }}>
        <Text style={{ color: '#94a3b8' }}>{t('auth.alreadyMember')}</Text>
        <Link href="/login" replace style={{ color: '#3b82f6', fontWeight: '600' }}>{t('auth.loginBtn')}</Link>
      </View>
    </AuthScreen>
  );
}
