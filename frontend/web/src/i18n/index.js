import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import fr from '../locales/fr/translation.json';
import en from '../locales/en/translation.json';
import ar from '../locales/ar/translation.json';
import tn from '../locales/tn/translation.json';

export const RTL_LANGUAGES = ['ar', 'tn'];
export const SUPPORTED_LANGUAGES = ['fr', 'en', 'ar', 'tn'];

export const applyDocumentDirection = (lng) => {
  const dir = RTL_LANGUAGES.includes(lng) ? 'rtl' : 'ltr';
  document.documentElement.setAttribute('dir', dir);
  document.documentElement.setAttribute('lang', lng);
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      fr: { translation: fr },
      en: { translation: en },
      ar: { translation: ar },
      tn: { translation: tn },
    },
    fallbackLng: 'fr',
    supportedLngs: SUPPORTED_LANGUAGES,
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'sportzone_language',
      caches: ['localStorage'],
    },
  });

applyDocumentDirection(i18n.resolvedLanguage || i18n.language || 'fr');

i18n.on('languageChanged', (lng) => {
  applyDocumentDirection(lng);
});

export default i18n;
