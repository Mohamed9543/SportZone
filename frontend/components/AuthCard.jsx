import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

// Fond + carte centrée des pages Connexion / Inscription du site (dégradé bleu nuit, carte slate arrondie).
export const AuthScreen = ({ subtitle, children }) => (
  <LinearGradient colors={['#172554', '#0f172a', '#111827']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={{ alignItems: 'center', marginBottom: 32 }}>
            <Ionicons name="barbell-outline" size={44} color="#3b82f6" style={{ marginBottom: 16 }} />
            <Text style={styles.brand}>SportZone</Text>
            <Text style={{ color: '#94a3b8' }}>{subtitle}</Text>
          </View>
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </LinearGradient>
);

export const AuthInput = ({ secure, style, ...props }) => {
  const [show, setShow] = React.useState(false);
  return (
    <View style={[{ marginBottom: 20, justifyContent: 'center' }, style]}>
      <TextInput
        placeholderTextColor="#64748b"
        autoCapitalize="none"
        {...props}
        secureTextEntry={secure && !show}
        style={[styles.input, secure && { paddingRight: 48 }]}
      />
      {secure && (
        <Pressable onPress={() => setShow((s) => !s)} style={styles.eye} hitSlop={8}>
          <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color="#94a3b8" />
        </Pressable>
      )}
    </View>
  );
};

export const AuthButton = ({ title, loading, onPress }) => {
  const { t } = useTranslation();
  return (
  <Pressable onPress={onPress} disabled={loading} style={{ opacity: loading ? 0.7 : 1 }}>
    <LinearGradient colors={['#3b82f6', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btn}>
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>{loading ? t('auth.wait') : title}</Text>
    </LinearGradient>
  </Pressable>
  );
};

export const AuthError = ({ title, message }) =>
  message ? (
    <View style={styles.error}>
      <Ionicons name="alert-circle-outline" size={20} color="#f87171" style={{ marginTop: 2 }} />
      <View style={{ flex: 1 }}>
        {title ? <Text style={{ color: '#f87171', fontWeight: '500' }}>{title}</Text> : null}
        <Text style={{ color: 'rgba(248,113,113,0.8)', fontSize: 14, marginTop: title ? 4 : 0 }}>{message}</Text>
      </View>
    </View>
  ) : null;

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  card: { width: '100%', maxWidth: 448, backgroundColor: 'rgba(15,23,42,0.95)', borderWidth: 1, borderColor: 'rgba(59,130,246,0.2)', borderRadius: 16, padding: 32 },
  brand: { color: '#fff', fontSize: 24, fontWeight: '700', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: 'rgba(59,130,246,0.2)', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, color: '#fff', fontSize: 16 },
  eye: { position: 'absolute', right: 16 },
  btn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  notice: { flexDirection: 'row', gap: 12, padding: 16, marginBottom: 24, backgroundColor: 'rgba(34,197,94,0.1)', borderWidth: 1, borderColor: 'rgba(34,197,94,0.3)', borderRadius: 12 },
  outline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 13, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(59,130,246,0.35)' },
  error: { flexDirection: 'row', gap: 12, padding: 16, marginBottom: 24, backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)', borderRadius: 12 },
});

export const AuthNotice = ({ message }) =>
  message ? (
    <View style={styles.notice}>
      <Ionicons name="checkmark-circle-outline" size={20} color="#4ade80" style={{ marginTop: 2 }} />
      <Text style={{ color: '#86efac', fontSize: 14, flex: 1 }}>{message}</Text>
    </View>
  ) : null;

export const AuthDivider = ({ label }) => {
  const { t } = useTranslation();
  return (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 20 }}>
    <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(59,130,246,0.2)' }} />
    <Text style={{ color: '#64748b', fontSize: 13 }}>{label || t('auth.or')}</Text>
    <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(59,130,246,0.2)' }} />
  </View>
  );
};

// Bouton secondaire (contour bleu, comme les champs de la carte d'authentification)
export const AuthOutlineButton = ({ title, onPress, icon, disabled, loading }) => {
  const { t } = useTranslation();
  return (
  <Pressable onPress={onPress} disabled={disabled || loading} style={{ opacity: disabled || loading ? 0.6 : 1 }}>
    <View style={styles.outline}>
      {icon}
      <Text style={{ color: '#fff', fontWeight: '600', fontSize: 15 }}>{loading ? t('auth.wait') : title}</Text>
    </View>
  </Pressable>
  );
};
