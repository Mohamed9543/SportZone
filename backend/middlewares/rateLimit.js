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

module.exports = { authLimiter, apiLimiter, orderCreationLimiter };
