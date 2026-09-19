import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Link, Redirect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { authErrorMessage, forgotPassword, verifyOtp } from '../lib/authApi';
import { resetFlow } from '../lib/resetFlow';
import { maskEmail, validateOtp } from '../lib/validation';
import OtpInput from '../components/OtpInput';
import { AuthButton, AuthError, AuthNotice, AuthScreen } from '../components/AuthCard';

const secondsLeft = () => Math.max(0, Math.ceil((resetFlow.get().resendAvailableAt - Date.now()) / 1000));

export default function VerifyOtp() {
  const { t } = useTranslation();
  const router = useRouter();
  const { email } = resetFlow.get();
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [countdown, setCountdown] = useState(secondsLeft());

  useEffect(() => {
    const id = setInterval(() => setCountdown(secondsLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  const verify = useCallback(async (code) => {
    const problem = validateOtp(code);
    if (problem) return setError(problem);
    setLoading(true);
    setError('');
    try {
      const data = await verifyOtp(email, code);
      resetFlow.setResetToken(data.resetToken);
      router.replace('/reset-password');
    } catch (e) {
      setError(authErrorMessage(e));
      setOtp('');
    } finally {
      setLoading(false);
    }
  }, [email, router]);

  const resend = async () => {
    setResending(true);
    setError('');
    setInfo('');
    try {
      const data = await forgotPassword(email);
      resetFlow.setCooldown(data.cooldownSeconds || 60);
      setCountdown(secondsLeft());
      setOtp('');
      setInfo(t('auth.newCodeSent'));
    } catch (e) {
      if (e?.response?.data?.code === 'OTP_COOLDOWN') {
        resetFlow.setCooldown(e.response.data.retryAfter || 60);
        setCountdown(secondsLeft());
      }
      setError(authErrorMessage(e));
    } finally {
      setResending(false);
    }
  };

  // Accès direct sans avoir demandé de code : retour au début du parcours.
  if (!email) return <Redirect href="/forgot-password" />;

  return (
    <AuthScreen subtitle={t('auth.verifySubtitle')}>
      <Text style={{ color: '#94a3b8', fontSize: 14, marginBottom: 24, lineHeight: 20 }}>
        {t('auth.verifyTextBefore')}<Text style={{ color: '#fff' }}>{maskEmail(email)}</Text>{t('auth.verifyTextAfter')}
      </Text>
      <AuthNotice message={info} />
      <AuthError message={error} />
      <View style={{ marginBottom: 24 }}>
        <OtpInput value={otp} onChange={(v) => { setOtp(v); if (error) setError(''); }} onComplete={verify} disabled={loading} hasError={!!error} />
      </View>
      <AuthButton title={t('auth.verify')} loading={loading} onPress={() => verify(otp)} />

      <View style={{ alignItems: 'center', marginTop: 24 }}>
        {countdown > 0 ? (
          <Text style={{ color: '#64748b', fontSize: 14 }}>{t('auth.resendIn', { s: countdown })}</Text>
        ) : (
          <Pressable onPress={resend} disabled={resending || loading}>
            <Text style={{ color: '#3b82f6', fontWeight: '600', fontSize: 14, opacity: resending ? 0.6 : 1 }}>{resending ? t('auth.sending') : t('auth.resend')}</Text>
          </Pressable>
        )}
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 24 }}>
        <Link href="/forgot-password" replace style={{ color: '#94a3b8', fontSize: 14 }}>{t('auth.changeEmail')}</Link>
        <Link href="/login" replace style={{ color: '#3b82f6', fontWeight: '600', fontSize: 14 }}>{t('auth.loginShort')}</Link>
      </View>
    </AuthScreen>
  );
}
