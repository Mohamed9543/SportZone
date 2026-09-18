import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, GRADIENT_BG, GRADIENT_BTN } from '../lib/theme';

export const Button = ({ title, onPress, loading, disabled, variant = 'primary', style }) => {
  const off = disabled || loading;
  if (variant === 'primary') {
    return (
      <Pressable onPress={onPress} disabled={off} style={[{ opacity: off ? 0.6 : 1 }, style]}>
        <LinearGradient colors={GRADIENT_BTN} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btn}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{title}</Text>}
        </LinearGradient>
      </Pressable>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      style={[styles.btn, variant === 'danger' ? styles.danger : styles.outline, { opacity: off ? 0.6 : 1 }, style]}
    >
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{title}</Text>}
    </Pressable>
  );
};

export const Input = ({ label, error, style, ...props }) => (
  <View style={[{ marginBottom: 14 }, style]}>
    {label ? <Text style={styles.label}>{label}</Text> : null}
    <TextInput
      placeholderTextColor={colors.muted}
      autoCapitalize="none"
      {...props}
      style={[styles.input, error && { borderColor: colors.danger }]}
    />
    {error ? <Text style={styles.error}>{error}</Text> : null}
  </View>
);

export const ErrorBox = ({ message }) =>
  message ? (
    <View style={styles.errorBox}>
      <Text style={{ color: '#fca5a5' }}>{message}</Text>
    </View>
  ) : null;

export const GradientScreen = ({ children, style }) => (
  <LinearGradient colors={GRADIENT_BG} style={[{ flex: 1 }, style]}>{children}</LinearGradient>
);

export const Card = ({ children, style }) => <View style={[styles.card, style]}>{children}</View>;

export const Center = ({ children }) => <View style={styles.center}>{children}</View>;

export const Loader = () => (
  <Center>
    <ActivityIndicator size="large" color={colors.primary} />
  </Center>
);

export const Empty = ({ emoji = '🛒', title, subtitle, action }) => (
  <Center>
    <Text style={{ fontSize: 56, marginBottom: 12 }}>{emoji}</Text>
    <Text style={styles.emptyTitle}>{title}</Text>
    {subtitle ? <Text style={styles.emptySub}>{subtitle}</Text> : null}
    {action}
  </Center>
);

export const Chip = ({ label, active, onPress }) => (
  <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
    <Text style={{ color: active ? '#fff' : colors.muted, fontWeight: '600' }}>{label}</Text>
  </Pressable>
);

export const Row = ({ label, value, bold, color }) => (
  <View style={styles.row}>
    <Text style={{ color: bold ? colors.text : colors.muted, fontWeight: bold ? '700' : '400', fontSize: bold ? 17 : 14 }}>{label}</Text>
    <Text style={{ color: color || colors.text, fontWeight: bold ? '700' : '500', fontSize: bold ? 17 : 14 }}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  btn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  outline: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  danger: { backgroundColor: colors.danger },
  label: { color: colors.muted, marginBottom: 6, fontSize: 13 },
  input: {
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12, color: colors.text, fontSize: 15,
  },
  error: { color: colors.danger, marginTop: 4, fontSize: 12 },
  errorBox: { backgroundColor: 'rgba(239,68,68,0.12)', borderColor: 'rgba(239,68,68,0.4)', borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 14 },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: colors.border },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.bg },
  emptyTitle: { color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: 6, textAlign: 'center' },
  emptySub: { color: colors.muted, textAlign: 'center', marginBottom: 20 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, marginRight: 8 },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
});
