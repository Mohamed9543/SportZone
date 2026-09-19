const mongoose = require('mongoose');

// Un enregistrement par adresse email : code OTP hashé (jamais en clair), expiration, tentatives, état.
// Créé aussi pour les emails inconnus (userId = null) afin que les réponses de l'API ne révèlent pas si un compte existe.
const passwordResetOtpSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  otpHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  verified: { type: Boolean, default: false }, // OTP validé → un jeton de réinitialisation a été émis
  used: { type: Boolean, default: false },
  lastSentAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  // Index TTL : MongoDB supprime automatiquement l'enregistrement à cette date.
  expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
});

module.exports = mongoose.model('PasswordResetOTP', passwordResetOtpSchema);
