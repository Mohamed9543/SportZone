const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }
  next();
};

const registerRules = [
  body('firstName').trim().notEmpty().withMessage('Le prénom est requis').isLength({ max: 60 }),
  body('lastName').trim().notEmpty().withMessage('Le nom est requis').isLength({ max: 60 }),
  body('email').trim().isEmail().withMessage('Email invalide').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères'),
  body('phone').optional({ checkFalsy: true }).isString().isLength({ max: 30 }),
  handleValidation,
];

const loginRules = [
  body('email').trim().isEmail().withMessage('Email invalide').normalizeEmail(),
  body('password').notEmpty().withMessage('Mot de passe requis'),
  handleValidation,
];

const changePasswordRules = [
  body('currentPassword').notEmpty().withMessage('Mot de passe actuel requis'),
  body('newPassword').isLength({ min: 6 }).withMessage('Le nouveau mot de passe doit contenir au moins 6 caractères'),
  handleValidation,
];

const createOrderRules = [
  body('orderItems').isArray({ min: 1 }).withMessage('La commande doit contenir au moins un article'),
  body('orderItems.*.productId').notEmpty().withMessage('productId requis pour chaque article'),
  body('orderItems.*.quantity').optional().isInt({ min: 1 }).withMessage('Quantité invalide'),
  body('shippingAddress.fullName').trim().notEmpty().withMessage('Le nom du destinataire est requis'),
  body('shippingAddress.phone').trim().notEmpty().withMessage('Le téléphone est requis'),
  body('shippingAddress.email').trim().isEmail().withMessage('Email de livraison invalide'),
  body('shippingAddress.city').trim().notEmpty().withMessage('La ville est requise'),
  body('paymentMethod').optional().isIn(['card', 'cash', 'bank_transfer']).withMessage('Méthode de paiement invalide'),
  handleValidation,
];

const createProductRules = [
  body('name').trim().notEmpty().withMessage('Le nom du produit est requis').isLength({ max: 150 }),
  body('price').notEmpty().withMessage('Le prix est requis').isFloat({ min: 0 }).withMessage('Prix invalide'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock invalide'),
  handleValidation,
];

const couponValidateRules = [
  body('code').trim().notEmpty().withMessage('Code promo requis').isLength({ max: 30 }),
  body('subtotal').optional().isFloat({ min: 0 }),
  handleValidation,
];

// ---------- Mot de passe oublié (OTP) & connexion Google ----------
const forgotPasswordRules = [
  body('email').trim().isEmail().withMessage('Email invalide').normalizeEmail(),
  handleValidation,
];

const verifyOtpRules = [
  body('email').trim().isEmail().withMessage('Email invalide').normalizeEmail(),
  body('otp').isString().matches(/^\d{6}$/).withMessage('Le code doit contenir 6 chiffres'),
  handleValidation,
];

// Même politique de mot de passe que l'inscription et le changement de mot de passe (min. 6 caractères).
const resetPasswordRules = [
  body('resetToken').isString().notEmpty().withMessage('Jeton de réinitialisation requis'),
  body('newPassword').isString().isLength({ min: 6, max: 128 }).withMessage('Le mot de passe doit contenir au moins 6 caractères'),
  body('confirmPassword').optional().isString(),
  handleValidation,
];

const googleLoginRules = [
  body('idToken').isString().notEmpty().isLength({ max: 5000 }).withMessage('Jeton Google requis'),
  handleValidation,
];

module.exports = {
  handleValidation,
  registerRules,
  loginRules,
  changePasswordRules,
  forgotPasswordRules,
  verifyOtpRules,
  resetPasswordRules,
  googleLoginRules,
  createOrderRules,
  createProductRules,
  couponValidateRules,
};
