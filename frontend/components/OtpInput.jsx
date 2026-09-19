import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { OTP_LENGTH } from '../lib/validation';

// Saisie du code : 6 cases, clavier numérique, un seul TextInput réel (gère collage et remplissage automatique SMS/email).
export default function OtpInput({ value, onChange, onComplete, disabled, hasError }) {
  const inputRef = useRef(null);
  const [focused, setFocused] = useState(false);

  const handleChange = (text) => {
    const digits = text.replace(/\D/g, '').slice(0, OTP_LENGTH);
    onChange(digits);
    if (digits.length === OTP_LENGTH) onComplete?.(digits);
  };

  return (
    <Pressable onPress={() => inputRef.current?.focus()} disabled={disabled}>
      <View style={styles.row}>
        {Array.from({ length: OTP_LENGTH }).map((_, i) => {
          const active = focused && (i === value.length || (i === OTP_LENGTH - 1 && value.length === OTP_LENGTH));
          return (
            <View key={i} style={[styles.box, active && styles.boxActive, hasError && styles.boxError]}>
              <Text style={styles.digit}>{value[i] || ''}</Text>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        keyboardType="number-pad"
        inputMode="numeric"
        maxLength={OTP_LENGTH}
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        editable={!disabled}
        autoFocus
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        caretHidden
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  box: { flex: 1, height: 56, maxWidth: 56, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(59,130,246,0.2)', alignItems: 'center', justifyContent: 'center' },
  boxActive: { borderColor: '#3b82f6' },
  boxError: { borderColor: '#ef4444' },
  digit: { color: '#fff', fontSize: 24, fontWeight: '700' },
  hidden: { position: 'absolute', opacity: 0, width: '100%', height: '100%' },
});
