const crypto = require('crypto');

const OTP_LENGTH = 6;
const OTP_TTL_MS = 10 * 60 * 1000; // expiration : 10 minutes
const OTP_MAX_ATTEMPTS = 5; // tentatives d'échec maximum
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // délai avant de pouvoir renvoyer un code
const RESET_TOKEN_TTL = '10m'; // durée de vie du jeton de réinitialisation (après OTP validé)

// Code à 6 chiffres généré avec un CSPRNG (crypto.randomInt), zéros initiaux conservés.
const generateOtp = () => String(crypto.randomInt(0, 10 ** OTP_LENGTH)).padStart(OTP_LENGTH, '0');

// Empreinte HMAC-SHA256 avec un secret serveur : le code n'est jamais stocké en clair.
const hashOtp = (email, otp) =>
  crypto.createHmac('sha256', process.env.JWT_SECRET).update(`${String(email).toLowerCase()}:${otp}`).digest('hex');

// Comparaison en temps constant.
const otpMatches = (email, otp, storedHash) => {
  const a = Buffer.from(hashOtp(email, otp), 'hex');
  const b = Buffer.from(String(storedHash), 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

module.exports = { OTP_LENGTH, OTP_TTL_MS, OTP_MAX_ATTEMPTS, OTP_RESEND_COOLDOWN_MS, RESET_TOKEN_TTL, generateOtp, hashOtp, otpMatches };
