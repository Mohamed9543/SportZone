import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import api, { errorMessage } from '../lib/api';
import { useShop } from '../context/ShopContext';
import { AuthButton, AuthError, AuthInput, AuthScreen } from '../components/AuthCard';

export default function Signup() {
  const router = useRouter();
  const { login } = useShop();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    if (!form.firstName.trim()) return 'Le prénom est requis';
    if (!form.lastName.trim()) return 'Le nom est requis';
    if (!form.email.trim()) return "L'email est requis";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Format email invalide';
    if (!form.password) return 'Le mot de passe est requis';
    if (form.password.length < 6) return 'Le mot de passe doit contenir au moins 6 caractères';
    if (form.password !== form.confirm) return 'Les mots de passe ne correspondent pas';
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
      setError(errorMessage(e, "Erreur lors de l'inscription"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen subtitle="Créer ton compte">
      <AuthError message={error} />
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <AuthInput style={{ flex: 1 }} value={form.firstName} onChangeText={set('firstName')} placeholder="Prénom" autoCapitalize="words" editable={!loading} />
        <AuthInput style={{ flex: 1 }} value={form.lastName} onChangeText={set('lastName')} placeholder="Nom" autoCapitalize="words" editable={!loading} />
      </View>
      <AuthInput value={form.email} onChangeText={set('email')} placeholder="Email" keyboardType="email-address" editable={!loading} />
      <AuthInput value={form.phone} onChangeText={set('phone')} placeholder="Numéro de téléphone" keyboardType="phone-pad" editable={!loading} />
      <AuthInput value={form.password} onChangeText={set('password')} placeholder="Mot de passe" secure editable={!loading} />
      <AuthInput value={form.confirm} onChangeText={set('confirm')} placeholder="Confirmer le mot de passe" secure editable={!loading} />
      <AuthButton title="Créer mon compte" loading={loading} onPress={submit} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 32 }}>
        <Text style={{ color: '#94a3b8' }}>Déjà membre ?</Text>
        <Link href="/login" replace style={{ color: '#3b82f6', fontWeight: '600' }}>Se connecter</Link>
      </View>
    </AuthScreen>
  );
}
