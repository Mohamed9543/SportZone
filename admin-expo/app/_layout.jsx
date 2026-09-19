import React from 'react';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AdminAuthProvider } from '../src/context/AdminAuthContext';
import { ToastProvider } from '../src/context/ToastContext';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#0f0f1e' }}>
      <SafeAreaProvider>
        <AdminAuthProvider>
          <ToastProvider>
            <StatusBar style="light" />
            <Slot />
          </ToastProvider>
        </AdminAuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
