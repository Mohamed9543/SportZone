// État du parcours « Mot de passe oublié », conservé uniquement en mémoire (jamais persisté, jamais dans l'URL) :
// email saisi, prochaine date de renvoi autorisée, et jeton de réinitialisation (après OTP validé).
let state = { email: '', resendAvailableAt: 0, resetToken: '' };

export const resetFlow = {
  get: () => state,
  start: (email, cooldownSeconds = 60) => {
    state = { email: email.trim(), resendAvailableAt: Date.now() + cooldownSeconds * 1000, resetToken: '' };
  },
  setCooldown: (seconds) => { state = { ...state, resendAvailableAt: Date.now() + seconds * 1000 }; },
  setResetToken: (resetToken) => { state = { ...state, resetToken }; },
  clear: () => { state = { email: '', resendAvailableAt: 0, resetToken: '' }; },
};
