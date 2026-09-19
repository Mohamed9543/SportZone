import React from 'react';
import { Platform, TextInput } from 'react-native';
import { W } from '../../constants/theme';

// Champ <input type="date"> / <input type="datetime-local"> de l'Admin web.
// Web : vrai sélecteur natif du navigateur (identique). Mobile : saisie texte au même format ISO.
const baseStyle = { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, backgroundColor: W(0.05), borderWidth: 1, borderColor: W(0.1), color: '#fff', fontSize: 16 };

export default function DateInput({ value, onChange, mode = 'date', style, bare }) {
  if (Platform.OS === 'web') {
    const inputStyle = {
      ...baseStyle,
      backgroundColor: style?.backgroundColor ?? baseStyle.backgroundColor,
      borderColor: style?.borderColor ?? baseStyle.borderColor,
      borderRadius: style?.borderRadius ?? baseStyle.borderRadius,
      paddingLeft: style?.paddingHorizontal ?? 16,
      paddingRight: style?.paddingHorizontal ?? 16,
      paddingTop: style?.paddingVertical ?? 12,
      paddingBottom: style?.paddingVertical ?? 12,
      fontFamily: 'inherit',
      colorScheme: 'dark',
      width: '100%',
      boxSizing: 'border-box',
      outline: 'none',
    };
    return React.createElement('input', {
      type: mode === 'datetime' ? 'datetime-local' : 'date',
      value: value || '',
      onChange: (e) => onChange(e.target.value),
      style: inputStyle,
    });
  }
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={mode === 'datetime' ? 'AAAA-MM-JJTHH:MM' : 'AAAA-MM-JJ'}
      placeholderTextColor={W(0.4)}
      autoCapitalize="none"
      style={[baseStyle, style]}
    />
  );
}
