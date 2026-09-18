import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import { I18nManager } from 'react-native';
import { KEYS, getItem, setItem } from './storage';

import fr from '../locales/fr/translation.json';
import en from '../locales/en/translation.json';
import ar from '../locales/ar/translation.json';
import tn from '../locales/tn/translation.json';

export const RTL_LANGUAGES = ['ar', 'tn'];
export const SUPPORTED_LANGUAGES = ['fr', 'en', 'ar', 'tn'];

const deviceLanguage = () => {
  const code = Localization.getLocales?.()[0]?.languageCode;
  return SUPPORTED_LANGUAGES.includes(code) ? code : 'fr';
};

i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, en: { translation: en }, ar: { translation: ar }, tn: { translation: tn } },
  lng: deviceLanguage(),
  fallbackLng: 'fr',
  interpolation: { escapeValue: false },
});

// Restaure la langue choisie par l'utilisateur.
getItem(KEYS.language).then((saved) => {
  if (saved && SUPPORTED_LANGUAGES.includes(saved) && saved !== i18n.language) i18n.changeLanguage(saved);
});

// Change la langue et la mémorise. Le sens RTL (ar/tn) s'applique au prochain redémarrage de l'app.
export const setLanguage = async (lng) => {
  await i18n.changeLanguage(lng);
  await setItem(KEYS.language, lng);
  const rtl = RTL_LANGUAGES.includes(lng);
  if (I18nManager.isRTL !== rtl) {
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl);
  }
};

export default i18n;
