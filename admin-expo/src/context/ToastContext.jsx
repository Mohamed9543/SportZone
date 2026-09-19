import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';

// Reproduit react-toastify (position top-right, thème dark, autoClose 3000 ms, barre de progression).
const ToastContext = createContext(null);

const TYPES = {
  success: { color: '#07bc0c', icon: 'check-circle' },
  error: { color: '#e74c3c', icon: 'alert-circle' },
  info: { color: '#3498db', icon: 'info' },
  warning: { color: '#f1c40f', icon: 'alert-triangle' },
};

const ToastItem = ({ toast, onClose }) => {
  const progress = useRef(new Animated.Value(1)).current;
  const type = TYPES[toast.type] || TYPES.info;

  useEffect(() => {
    const anim = Animated.timing(progress, { toValue: 0, duration: toast.autoClose, easing: Easing.linear, useNativeDriver: false });
    anim.start(({ finished }) => finished && onClose(toast.id));
    return () => anim.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Pressable onPress={() => onClose(toast.id)} style={styles.toast}>
      <View style={styles.body}>
        <Feather name={type.icon} size={20} color={type.color} />
        <Text style={styles.text}>{toast.message}</Text>
      </View>
      <Animated.View
        style={[styles.progress, { backgroundColor: type.color, width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
      />
    </Pressable>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);
  const { width } = useWindowDimensions();

  const close = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback((type, message, opts = {}) => {
    counter.current += 1;
    setToasts((t) => [...t, { id: counter.current, type, message, autoClose: opts.autoClose || 3000 }]);
  }, []);

  const api = useMemo(
    () => ({
      success: (m, o) => push('success', m, o),
      error: (m, o) => push('error', m, o),
      info: (m, o) => push('info', m, o),
      warning: (m, o) => push('warning', m, o),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <View pointerEvents="box-none" style={[styles.container, { width: Math.min(320, width - 32) }]}>
        {toasts.map((t) => <ToastItem key={t.id} toast={t} onClose={close} />)}
      </View>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};

const styles = StyleSheet.create({
  container: { position: 'absolute', top: 16, right: 16, zIndex: 9999, elevation: 9999 },
  toast: {
    backgroundColor: '#121212', borderRadius: 6, marginBottom: 16, minHeight: 64, padding: 8, overflow: 'hidden', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 1 }, elevation: 8,
  },
  body: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 6 },
  text: { color: '#fff', fontSize: 14, flex: 1 },
  progress: { position: 'absolute', left: 0, bottom: 0, height: 5, opacity: 0.7 },
});
