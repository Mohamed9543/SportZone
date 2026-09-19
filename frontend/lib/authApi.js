import api from './api';

// Appels d'authentification. La clé Resend n'existe jamais ici : le mobile appelle uniquement le backend.
export const forgotPassword = async (email) => (await api.post('/auth/forgot-password', { email: email.trim() })).data;
export const verifyOtp = async (email, otp) => (await api.post('/auth/verify-otp', { email: email.trim(), otp })).data;
export const resetPassword = async (resetToken, newPassword, confirmPassword) =>
  (await api.post('/auth/reset-password', { resetToken, newPassword, confirmPassword })).data;
export const googleLogin = async (idToken) => (await api.post('/auth/google', { idToken })).data;

// Message lisible pour l'utilisateur à partir d'une erreur axios (codes renvoyés par le backend).
export const authErrorMessage = (error, fallback = 'Une erreur est survenue. Veuillez réessayer.') => {
  if (!error?.response) {
    if (error?.message === 'Network Error' || error?.code === 'ECONNABORTED') return 'Erreur réseau. Vérifiez votre connexion et que le serveur est joignable.';
    return fallback;
  }
  const { status, data } = error.response;
  if (status >= 500) return 'Serveur indisponible. Veuillez réessayer dans un instant.';
  switch (data?.code) {
    case 'OTP_INVALID':
      return typeof data.attemptsRemaining === 'number' ? `Code incorrect. Il vous reste ${data.attemptsRemaining} tentative${data.attemptsRemaining > 1 ? 's' : ''}.` : 'Code incorrect.';
    case 'OTP_EXPIRED': return 'Code expiré. Demandez un nouveau code.';
    case 'OTP_USED': return 'Ce code a déjà été utilisé. Demandez un nouveau code.';
    case 'OTP_TOO_MANY_ATTEMPTS': return 'Trop de tentatives. Demandez un nouveau code.';
    case 'OTP_COOLDOWN': return 'Veuillez patienter avant de renvoyer un code.';
    case 'RESET_TOKEN_INVALID': return data.message || 'Session de réinitialisation expirée. Recommencez la procédure.';
    default: return data?.message || fallback;
  }
};
