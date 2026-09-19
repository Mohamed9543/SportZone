import { Platform } from 'react-native';

// Identifiants OAuth Google (publics, ce ne sont pas des secrets). Définis dans .env :
//   EXPO_PUBLIC_GOOGLE_CLIENT_ID          → client « Web » (utilisé pour `expo start --web`)
//   EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID  → client « Android » (build de développement / production)
//   EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID      → client « iOS »
export const GOOGLE = {
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '',
  androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || '',
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '',
};

// Identifiant requis pour la plateforme courante (Expo Go ne peut pas utiliser les clients Android/iOS natifs).
export const googleClientIdForPlatform = () =>
  Platform.select({ web: GOOGLE.webClientId, android: GOOGLE.androidClientId, ios: GOOGLE.iosClientId, default: '' });

export const isGoogleConfigured = () => !!googleClientIdForPlatform();

export const googleUnavailableReason = () =>
  Platform.OS === 'web'
    ? 'Connexion Google non configurée (EXPO_PUBLIC_GOOGLE_CLIENT_ID manquant).'
    : "Connexion Google indisponible dans Expo Go : elle nécessite un build de développement et l'identifiant client Google de cette plateforme (voir README).";
