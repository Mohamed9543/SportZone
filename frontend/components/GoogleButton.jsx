import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { AuthOutlineButton } from './AuthCard';
import { GOOGLE, googleUnavailableReason, isGoogleConfigured } from '../lib/googleConfig';

// Termine proprement la session d'authentification dans le navigateur (requis sur le web).
WebBrowser.maybeCompleteAuthSession();

// Flux : Google renvoie un jeton d'identité → `onIdToken` l'envoie au backend, qui le vérifie et émet le JWT de l'application.
function GoogleButtonReady({ onIdToken, onError, disabled }) {
  const { t } = useTranslation();
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    webClientId: GOOGLE.webClientId || undefined,
    androidClientId: GOOGLE.androidClientId || undefined,
    iosClientId: GOOGLE.iosClientId || undefined,
    selectAccount: true,
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!response) return;
    setBusy(false);
    if (response.type === 'success') {
      const idToken = response.params?.id_token || response.authentication?.idToken;
      if (idToken) onIdToken(idToken);
      else onError(t('google.noToken'));
    } else if (response.type === 'error') {
      onError(response.error?.message || t('google.error'));
    } else if (response.type === 'cancel' || response.type === 'dismiss') {
      onError(t('google.cancelled'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [response]);

  const start = async () => {
    setBusy(true);
    try {
      await promptAsync();
    } catch {
      setBusy(false);
      onError(t('google.cannotStart'));
    }
  };

  return (
    <AuthOutlineButton
      title={t('google.continue')}
      onPress={start}
      disabled={!request || disabled}
      loading={busy}
      icon={<Ionicons name="logo-google" size={20} color="#fff" />}
    />
  );
}

export default function GoogleButton(props) {
  const { t } = useTranslation();
  // Sans identifiant client pour cette plateforme le hook Google lèverait une erreur : on affiche un bouton explicite.
  if (!isGoogleConfigured()) {
    return (
      <View>
        <AuthOutlineButton title={t('google.continue')} onPress={() => props.onError(googleUnavailableReason())} icon={<Ionicons name="logo-google" size={20} color="#fff" />} />
        <Text style={{ color: '#64748b', fontSize: 12, marginTop: 8, textAlign: 'center' }}>{googleUnavailableReason()}</Text>
      </View>
    );
  }
  return <GoogleButtonReady {...props} />;
}
