import { Alert, Platform } from 'react-native';

// Équivalent de window.confirm : boîte du navigateur sur le web, Alert natif sur mobile. Retourne une Promise<boolean>.
export const confirmAsync = (message) =>
  new Promise((resolve) => {
    if (Platform.OS === 'web') {
      resolve(window.confirm(message));
      return;
    }
    Alert.alert('Confirmation', message, [
      { text: 'Annuler', style: 'cancel', onPress: () => resolve(false) },
      { text: 'OK', onPress: () => resolve(true) },
    ]);
  });
