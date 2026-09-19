import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { authErrorMessage, forgotPassword } from '../lib/authApi';
import { resetFlow } from '../lib/resetFlow';
import { validateEmail } from '../lib/validation';
import { AuthButton, AuthError, AuthInput, AuthScreen } from '../components/AuthCard';

export default function ForgotPassword() {
  const { t } = useTranslation();
  const router = useRouter();
  const [email, setEmail] = useState(resetFlow.get().email);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    const problem = validateEmail(email);
    if (problem) return setError(problem);
    setLoading(true);
    setError('');
    try {
      const data = await forgotPassword(email);
      resetFlow.start(email, data.cooldownSeconds || 60);
      router.push('/verify-otp');
    } catch (e) {
      // Cooldown actif pour cette adresse : on passe quand même à l'écran du code (déjà envoyé il y a moins d'une minute).
      if (e?.response?.data?.code === 'OTP_COOLDOWN') {
        resetFlow.start(email, e.response.data.retryAfter || 60);
        router.push('/verify-otp');
        return;
      }
      setError(authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen subtitle={t('auth.forgotSubtitle')}>
      <Text style={{ color: '#94a3b8', fontSize: 14, marginBottom: 20, lineHeight: 20 }}>
        {t('auth.forgotText')}
      </Text>
      <AuthError message={error} />
      <AuthInput value={email} onChangeText={setEmail} placeholder={t('auth.emailPh')} keyboardType="email-address" autoComplete="email" editable={!loading} onSubmitEditing={submit} />
      <AuthButton title={t('auth.sendCode')} loading={loading} onPress={submit} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 32 }}>
        <Link href="/login" replace style={{ color: '#3b82f6', fontWeight: '600', fontSize: 14 }}>{t('auth.backToLogin')}</Link>
      </View>
    </AuthScreen>
  );
}
