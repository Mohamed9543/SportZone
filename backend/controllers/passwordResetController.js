const jwt = require('jsonwebtoken');
const User = require('../models/User');
const PasswordResetOTP = require('../models/PasswordResetOTP');
const { sendPasswordResetOtpEmail } = require('../utils/emailService');
const {
  OTP_TTL_MS,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_MS,
  RESET_TOKEN_TTL,
  generateOtp,
  hashOtp,
  otpMatches,
} = require('../utils/otp');

const GENERIC_MESSAGE = 'Si cette adresse correspond à un compte, un code de vérification a été envoyé.';
const RESET_PURPOSE = 'password-reset';

// POST /api/auth/forgot-password  { email }
// Réponse volontairement identique que le compte existe ou non (pas d'énumération d'emails).
const forgotPassword = async (req, res) => {
  try {
    const email = String(req.body.email).toLowerCase().trim();
    const now = Date.now();

    // Délai anti-abus avant un nouvel envoi (60 s), appliqué aussi aux emails inconnus.
    const existing = await PasswordResetOTP.findOne({ email });
    if (existing) {
      const wait = OTP_RESEND_COOLDOWN_MS - (now - existing.lastSentAt.getTime());
      if (wait > 0) {
        return res.status(429).json({
          success: false,
          code: 'OTP_COOLDOWN',
          message: 'Veuillez patienter avant de renvoyer un code.',
          retryAfter: Math.ceil(wait / 1000),
        });
      }
    }

    const user = await User.findOne({ email });
    const otp = generateOtp();

    // Remplace tout code précédent : un seul code actif par adresse.
    await PasswordResetOTP.findOneAndUpdate(
      { email },
      {
        email,
        userId: user && !user.isBlocked ? user._id : null,
        otpHash: hashOtp(email, otp),
        attempts: 0,
        verified: false,
        used: false,
        lastSentAt: new Date(now),
        createdAt: new Date(now),
        expiresAt: new Date(now + OTP_TTL_MS),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    if (user && !user.isBlocked) {
      // L'échec d'envoi est journalisé côté serveur mais n'est pas divulgué au client.
      await sendPasswordResetOtpEmail(user, otp, OTP_TTL_MS / 60000);
    }

    return res.json({
      success: true,
      message: GENERIC_MESSAGE,
      cooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
      expiresInMinutes: OTP_TTL_MS / 60000,
    });
  } catch (error) {
    console.error('forgotPassword error:', error);
    return res.status(500).json({ success: false, message: 'Erreur serveur. Veuillez réessayer.' });
  }
};

// POST /api/auth/verify-otp  { email, otp }  →  { resetToken }
const verifyOtp = async (req, res) => {
  try {
    const email = String(req.body.email).toLowerCase().trim();
    const otp = String(req.body.otp);

    const record = await PasswordResetOTP.findOne({ email });
    if (!record) {
      return res.status(400).json({ success: false, code: 'OTP_EXPIRED', message: 'Code expiré. Demandez un nouveau code.' });
    }
    if (record.expiresAt.getTime() <= Date.now()) {
      return res.status(400).json({ success: false, code: 'OTP_EXPIRED', message: 'Code expiré. Demandez un nouveau code.' });
    }
    if (record.used || record.verified) {
      return res.status(400).json({ success: false, code: 'OTP_USED', message: 'Ce code a déjà été utilisé. Demandez un nouveau code.' });
    }
    if (record.attempts >= OTP_MAX_ATTEMPTS) {
      return res.status(429).json({ success: false, code: 'OTP_TOO_MANY_ATTEMPTS', message: 'Trop de tentatives. Demandez un nouveau code.' });
    }

    // Enregistrement fictif (email inconnu) ou code faux : même réponse « Code incorrect ».
    const ok = record.userId && otpMatches(email, otp, record.otpHash);
    if (!ok) {
      const updated = await PasswordResetOTP.findOneAndUpdate({ _id: record._id }, { $inc: { attempts: 1 } }, { new: true });
      const remaining = Math.max(0, OTP_MAX_ATTEMPTS - (updated?.attempts || OTP_MAX_ATTEMPTS));
      if (remaining === 0) {
        return res.status(429).json({ success: false, code: 'OTP_TOO_MANY_ATTEMPTS', message: 'Trop de tentatives. Demandez un nouveau code.' });
      }
      return res.status(400).json({ success: false, code: 'OTP_INVALID', message: 'Code incorrect.', attemptsRemaining: remaining });
    }

    // OTP valide (usage unique) → jeton de réinitialisation de courte durée, lié à cet enregistrement.
    record.verified = true;
    record.expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await record.save();

    const resetToken = jwt.sign({ rid: String(record._id), purpose: RESET_PURPOSE }, process.env.JWT_SECRET, { expiresIn: RESET_TOKEN_TTL });
    return res.json({ success: true, message: 'Code vérifié.', resetToken });
  } catch (error) {
    console.error('verifyOtp error:', error);
    return res.status(500).json({ success: false, message: 'Erreur serveur. Veuillez réessayer.' });
  }
};

// POST /api/auth/reset-password  { resetToken, newPassword, confirmPassword? }
const resetPassword = async (req, res) => {
  try {
    const { resetToken, newPassword, confirmPassword } = req.body;

    if (confirmPassword !== undefined && confirmPassword !== newPassword) {
      return res.status(400).json({ success: false, message: 'Les mots de passe ne correspondent pas.' });
    }

    let payload;
    try {
      payload = jwt.verify(resetToken, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ success: false, code: 'RESET_TOKEN_INVALID', message: 'Session de réinitialisation expirée. Recommencez la procédure.' });
    }
    if (payload.purpose !== RESET_PURPOSE || !payload.rid) {
      return res.status(401).json({ success: false, code: 'RESET_TOKEN_INVALID', message: 'Session de réinitialisation invalide.' });
    }

    const record = await PasswordResetOTP.findById(payload.rid);
    if (!record || !record.verified || record.used || !record.userId || record.expiresAt.getTime() <= Date.now()) {
      return res.status(401).json({ success: false, code: 'RESET_TOKEN_INVALID', message: 'Session de réinitialisation expirée. Recommencez la procédure.' });
    }

    const user = await User.findById(record.userId).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, code: 'RESET_TOKEN_INVALID', message: 'Session de réinitialisation invalide.' });
    }

    user.password = newPassword; // hashé par le hook pre('save') du modèle User
    await user.save();

    // Usage unique : le jeton et le code ne sont plus valables.
    await PasswordResetOTP.deleteOne({ _id: record._id });

    return res.json({ success: true, message: 'Mot de passe mis à jour avec succès.' });
  } catch (error) {
    console.error('resetPassword error:', error);
    return res.status(500).json({ success: false, message: 'Erreur serveur. Veuillez réessayer.' });
  }
};

module.exports = { forgotPassword, verifyOtp, resetPassword };
