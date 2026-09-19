import i18n from './i18n';

// Locale de formatage des dates selon la langue choisie (l'arabe tunisien utilise aussi ar-TN).
const LOCALES = { fr: 'fr-FR', en: 'en-GB', ar: 'ar-TN', tn: 'ar-TN' };

export const dateLocale = () => LOCALES[i18n.language] || 'fr-FR';
