import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Link, Redirect, useRouter } from 'expo-router';
import { authErrorMessage, resetPassword } from '../lib/authApi';
import { resetFlow } from '../lib/resetFlow';
import { PASSWORD_MIN, validateNewPassword } from '../lib/validation';
import { AuthButton, AuthError, AuthInput, AuthScreen } from '../components/AuthCard';

export default function ResetPassword() {
  const router = useRouter();
  const { resetToken } = resetFlow.get();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    const problem = validateNewPassword(password, confirm);
    if (problem) return setError(problem);
    setLoading(true);
    setError('');
    try {
      await resetPassword(resetToken, password, confirm);
      resetFlow.clear();
      // Pas de connexion automatique : retour au Login avec confirmation.
      router.replace({ pathname: '/login', params: { reset: '1' } });
    } catch (e) {
      const code = e?.response?.data?.code;
      setError(authErrorMessage(e));
      // Session expirée / invalide : impossible de continuer, on repart de l'étape « email ».
      if (code === 'RESET_TOKEN_INVALID') {
        resetFlow.clear();
        setTimeout(() => router.replace('/forgot-password'), 2500);
      }
    } finally {
      setLoading(false);
    }
  };

  // Accès sans code validé : retour au début du parcours.
  if (!resetToken) return <Redirect href="/forgot-password" />;

  return (
    <AuthScreen subtitle="Nouveau mot de passe">
      <Text style={{ color: '#94a3b8', fontSize: 14, marginBottom: 20, lineHeight: 20 }}>
        Code vérifié. Choisissez un nouveau mot de passe (au moins {PASSWORD_MIN} caractères).
      </Text>
      <AuthError message={error} />
      <AuthInput value={password} onChangeText={setPassword} placeholder="Nouveau mot de passe" secure autoComplete="new-password" editable={!loading} />
      <AuthInput value={confirm} onChangeText={setConfirm} placeholder="Confirmer le mot de passe" secure autoComplete="new-password" editable={!loading} onSubmitEditing={submit} />
      <AuthButton title="Mettre à jour le mot de passe" loading={loading} onPress={submit} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 32 }}>
        <Link href="/login" replace style={{ color: '#3b82f6', fontWeight: '600', fontSize: 14 }}>← Retour à la connexion</Link>
      </View>
    </AuthScreen>
  );
}
