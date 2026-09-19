// Règles de validation côté client. Elles doublent (sans les remplacer) celles du backend, qui restent la référence.
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const OTP_LENGTH = 6;

// Même politique que le backend (inscription / changement / réinitialisation) : 6 caractères minimum.
export const PASSWORD_MIN = 6;

export const validateEmail = (email) => {
  if (!email || !email.trim()) return 'Email requis';
  if (!EMAIL_RE.test(email.trim())) return 'Format email invalide';
  return '';
};

export const validateOtp = (otp) => (/^\d{6}$/.test(otp) ? '' : 'Saisissez les 6 chiffres du code');

export const validateNewPassword = (password, confirm) => {
  if (!password) return 'Mot de passe requis';
  if (password.length < PASSWORD_MIN) return `Le mot de passe doit contenir au moins ${PASSWORD_MIN} caractères`;
  if (password !== confirm) return 'Les mots de passe ne correspondent pas';
  return '';
};

// « jean.dupont@gmail.com » → « je•••••@gmail.com »
export const maskEmail = (email) => {
  const [name = '', domain = ''] = String(email).split('@');
  return `${name.slice(0, 2)}${'•'.repeat(Math.max(1, name.length - 2))}@${domain}`;
};
