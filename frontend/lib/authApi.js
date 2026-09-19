import api from './api';
import i18n from './i18n';

// Appels d'authentification. La clé Resend n'existe jamais ici : le mobile appelle uniquement le backend.
export const forgotPassword = async (email) => (await api.post('/auth/forgot-password', { email: email.trim() })).data;
export const verifyOtp = async (email, otp) => (await api.post('/auth/verify-otp', { email: email.trim(), otp })).data;
export const resetPassword = async (resetToken, newPassword, confirmPassword) =>
  (await api.post('/auth/reset-password', { resetToken, newPassword, confirmPassword })).data;
export const googleLogin = async (idToken) => (await api.post('/auth/google', { idToken })).data;

// Message lisible pour l'utilisateur à partir d'une erreur axios (codes renvoyés par le backend).
export const authErrorMessage = (error, fallback = i18n.t('err.genericRetry')) => {
  if (!error?.response) {
    if (error?.message === 'Network Error' || error?.code === 'ECONNABORTED') return i18n.t('err.network');
    return fallback;
  }
  const { status, data } = error.response;
  if (status >= 500) return i18n.t('err.server');
  switch (data?.code) {
    case 'OTP_INVALID':
      return typeof data.attemptsRemaining === 'number' ? i18n.t('otp.invalidLeft', { count: data.attemptsRemaining }) : i18n.t('otp.invalid');
    case 'OTP_EXPIRED': return i18n.t('otp.expired');
    case 'OTP_USED': return i18n.t('otp.used');
    case 'OTP_TOO_MANY_ATTEMPTS': return i18n.t('otp.tooMany');
    case 'OTP_COOLDOWN': return i18n.t('otp.cooldown');
    case 'RESET_TOKEN_INVALID': return i18n.t('otp.sessionExpired');
    default: return data?.message || fallback;
  }
};
