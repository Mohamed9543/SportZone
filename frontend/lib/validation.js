// Règles de validation côté client. Elles doublent (sans les remplacer) celles du backend, qui restent la référence.
import i18n from './i18n';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const OTP_LENGTH = 6;

// Même politique que le backend (inscription / changement / réinitialisation) : 6 caractères minimum.
export const PASSWORD_MIN = 6;

export const validateEmail = (email) => {
  if (!email || !email.trim()) return i18n.t('val.emailRequired');
  if (!EMAIL_RE.test(email.trim())) return i18n.t('val.emailInvalid');
  return '';
};

export const validateOtp = (otp) => (/^\d{6}$/.test(otp) ? '' : i18n.t('val.otp6'));

export const validateNewPassword = (password, confirm) => {
  if (!password) return i18n.t('val.passwordRequired');
  if (password.length < PASSWORD_MIN) return i18n.t('val.passwordMin', { min: PASSWORD_MIN });
  if (password !== confirm) return i18n.t('val.passwordMismatch');
  return '';
};

// « jean.dupont@gmail.com » → « je•••••@gmail.com »
export const maskEmail = (email) => {
  const [name = '', domain = ''] = String(email).split('@');
  return `${name.slice(0, 2)}${'•'.repeat(Math.max(1, name.length - 2))}@${domain}`;
};
