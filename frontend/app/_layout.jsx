import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '../lib/i18n';
import ShopProvider from '../context/ShopContext';
import Navbar from '../components/Navbar';
import { colors } from '../lib/theme';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaProvider>
        <ShopProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              // Même Navbar que le site sur tous les écrans (les onglets utilisent déjà la leur).
              header: () => <Navbar />,
              contentStyle: { backgroundColor: colors.bg },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="product/[id]" options={{ title: 'Produit' }} />
            <Stack.Screen name="checkout" options={{ title: 'Commande' }} />
            <Stack.Screen name="tracking/[orderId]" options={{ title: 'Suivi de commande' }} />
            <Stack.Screen name="orders" options={{ title: 'Mes commandes' }} />
            <Stack.Screen name="login" options={{ title: 'Connexion' }} />
            <Stack.Screen name="signup" options={{ title: 'Inscription' }} />
          </Stack>
        </ShopProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
