import React from 'react';
import { View } from 'react-native';
import { Stack, useRootNavigationState, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '../lib/i18n';
import { useTranslation } from 'react-i18next';
import ShopProvider, { useShop } from '../context/ShopContext';
import Navbar from '../components/Navbar';
import { colors } from '../lib/theme';

// Écrans accessibles sans être connecté.
const PUBLIC_SCREENS = ['login', 'signup', 'forgot-password', 'verify-otp', 'reset-password'];

// À l'ouverture de l'application : sans session → page Login automatiquement ; avec session → accueil.
// La même règle s'applique après une déconnexion ou l'expiration du jeton (401).
function AuthGate() {
  const router = useRouter();
  const segments = useSegments();
  const navReady = !!useRootNavigationState()?.key;
  const { user, ready } = useShop();

  React.useEffect(() => {
    if (!navReady || !ready) return;
    const screen = segments[0];
    const isPublic = PUBLIC_SCREENS.includes(screen);
    if (!user && !isPublic) router.replace('/login');
    else if (user && (screen === 'login' || screen === 'signup')) router.replace('/');
  }, [navReady, ready, user, segments, router]);

  return null;
}

function AppStack() {
  const { t } = useTranslation();
  const { ready } = useShop();
  // Le navigateur reste monté ; un écran noir le recouvre tant que la session n'est pas lue (pas de flash de l'accueil).
  return (
    <>
    <Stack
            screenOptions={{
              // Même Navbar que le site sur tous les écrans (les onglets utilisent déjà la leur).
              header: () => <Navbar />,
              contentStyle: { backgroundColor: colors.bg },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="product/[id]" options={{ title: t('screen.product') }} />
            <Stack.Screen name="checkout" options={{ title: t('screen.checkout') }} />
            <Stack.Screen name="tracking/[orderId]" options={{ title: t('screen.tracking') }} />
            <Stack.Screen name="orders" options={{ title: t('screen.orders') }} />
            <Stack.Screen name="login" options={{ title: t('screen.login') }} />
            <Stack.Screen name="signup" options={{ title: t('screen.signup') }} />
    </Stack>
    {!ready && <View pointerEvents="none" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.bg }} />}
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaProvider>
        <ShopProvider>
          <StatusBar style="light" />
          <AuthGate />
          <AppStack />
        </ShopProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
