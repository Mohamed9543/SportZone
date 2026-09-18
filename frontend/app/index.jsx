import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const WEB_PORT = 5173;

// En dev, Expo Go expose l'IP du PC (ex: 192.168.1.20:8081) : le site (Vite) tourne sur cette même machine.
const resolveWebUrl = () => {
  if (process.env.EXPO_PUBLIC_WEB_URL) return process.env.EXPO_PUBLIC_WEB_URL;
  const hostUri = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost;
  const host = hostUri?.split(':')[0];
  if (host) return `http://${host}:${WEB_PORT}`;
  return Platform.OS === 'android' ? `http://10.0.2.2:${WEB_PORT}` : `http://localhost:${WEB_PORT}`;
};

const WEB_URL = resolveWebUrl();

export default function App() {
  const insets = useSafeAreaInsets();
  const webRef = useRef(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Bouton retour Android : navigation dans le site avant de quitter l'app.
  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack) {
        webRef.current?.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [canGoBack]);

  const retry = useCallback(() => {
    setFailed(false);
    setAttempt((n) => n + 1);
  }, []);

  if (failed) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.title}>Impossible de charger SportZone</Text>
        <Text style={styles.text}>Adresse : {WEB_URL}</Text>
        <Text style={styles.text}>
          Vérifiez que le PC et le téléphone sont sur le même Wi-Fi, que le backend tourne (port 5001) et que le
          pare-feu autorise les ports 5173 et 5001.
        </Text>
        <Pressable style={styles.btn} onPress={retry}>
          <Text style={styles.btnText}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.flex, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <WebView
        key={attempt}
        ref={webRef}
        source={{ uri: WEB_URL }}
        style={styles.flex}
        containerStyle={{ backgroundColor: '#000' }}
        onNavigationStateChange={(s) => setCanGoBack(s.canGoBack)}
        onError={() => setFailed(true)}
        onHttpError={(e) => e.nativeEvent.statusCode >= 500 && setFailed(true)}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#3b82f6" />
          </View>
        )}
        javaScriptEnabled
        domStorageEnabled
        allowsBackForwardNavigationGestures
        pullToRefreshEnabled
        setSupportMultipleWindows={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#000' },
  center: { ...StyleSheet.absoluteFillObject, flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
  text: { color: '#9ca3af', textAlign: 'center', marginBottom: 10 },
  btn: { backgroundColor: '#3b82f6', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 24, marginTop: 10 },
  btnText: { color: '#fff', fontWeight: '700' },
});
