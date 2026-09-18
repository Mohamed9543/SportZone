import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import api, { errorMessage } from '../lib/api';
import { useShop } from '../context/ShopContext';
import { Button, ErrorBox, Input } from '../components/ui';
import { colors } from '../lib/theme';

export default function Signup() {
  const router = useRouter();
  const { login } = useShop();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    if (!form.firstName.trim() || !form.lastName.trim()) return 'Le nom et le prénom sont requis';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Format email invalide';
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
      // L'API renvoie directement un token : l'utilisateur est connecté après l'inscription.
      if (data.token && data.user) await login(data.user, data.token);
      router.replace('/');
    } catch (e) {
      setError(errorMessage(e, "Erreur lors de l'inscription"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={{ color: colors.text, fontSize: 26, fontWeight: '800', marginBottom: 20 }}>Créer un compte</Text>
        <ErrorBox message={error} />
        <Input label="Prénom" value={form.firstName} onChangeText={set('firstName')} autoCapitalize="words" />
        <Input label="Nom" value={form.lastName} onChangeText={set('lastName')} autoCapitalize="words" />
        <Input label="Email" value={form.email} onChangeText={set('email')} keyboardType="email-address" />
        <Input label="Téléphone" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
        <Input label="Mot de passe" value={form.password} onChangeText={set('password')} secureTextEntry />
        <Input label="Confirmer le mot de passe" value={form.confirm} onChangeText={set('confirm')} secureTextEntry />
        <Button title="Créer mon compte" onPress={submit} loading={loading} />
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20, gap: 6 }}>
          <Text style={{ color: colors.muted }}>Déjà membre ?</Text>
          <Link href="/login" replace style={{ color: colors.primary, fontWeight: '600' }}>Se connecter</Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
