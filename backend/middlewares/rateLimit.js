const rateLimit = require('express-rate-limit');

// Limite stricte sur les endpoints sensibles à la force brute (login/register/mot de passe).
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de tentatives. Réessayez dans quelques minutes.' },
});

// Limite générale sur l'ensemble de l'API pour éviter le scraping/abus.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de requêtes, veuillez ralentir.' },
});

// Limite dédiée à la création de commande (anti-spam de commandes).
const orderCreationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de commandes créées, veuillez patienter.' },
});

// Demande de code OTP : 5 par IP et par 15 minutes (en plus du délai de 60 s par adresse email).
const otpRequestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { success: false, message: 'Trop de demandes de code. Réessayez dans quelques minutes.' },
});

// Vérification du code / réinitialisation : 15 par IP et par 15 minutes (en plus des 5 tentatives par code).
const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { success: false, message: 'Trop de tentatives. Réessayez dans quelques minutes.' },
});

module.exports = { authLimiter, apiLimiter, orderCreationLimiter, otpRequestLimiter, otpVerifyLimiter };
