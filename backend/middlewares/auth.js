const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-this-in-production';

const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: '30d',
  });
};

const protect = async (req, res, next) => {
  let token;

  // 1. Check Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // 2. Check cookie (if using cookies)
  else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }
  // 3. Check query parameter (for testing)
  else if (req.query.token) {
    token = req.query.token;
  }

  // If no token in production, deny access
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Accès non autorisé. Token manquant.'
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Get user from database
    req.user = await User.findById(decoded.id).select('-password');
    
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    if (req.user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Ce compte a été suspendu.'
      });
    }

    console.log(`✅ Utilisateur authentifié: ${req.user.email} (${req.user.role})`);
    next();
  } catch (error) {
    console.error('❌ Erreur token:', error.message);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token invalide'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expirée'
      });
    }
    
    return res.status(401).json({
      success: false,
      message: 'Non autorisé'
    });
  }
};

// Attache req.user si un token valide est présent, sans jamais bloquer la requête
// (utilisé pour les routes accessibles aux invités comme la création de commande).
const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
  } catch (error) {
    // Token absent/invalide : on continue en tant qu'invité
  }
  next();
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Accès réservé aux administrateurs'
    });
  }
};

// Development middleware (bypass auth in dev)
const devBypass = (req, res, next) => {
  if (process.env.NODE_ENV === 'development') {
    console.log('🔓 Mode développement - bypass authentication');
    req.user = {
      _id: 'dev_user_id',
      role: 'user',
      firstName: 'Dev',
      lastName: 'User',
      email: 'dev@example.com'
    };
  }
  next();
};

module.exports = {
  protect,
  optionalAuth,
  admin,
  devBypass,
  generateToken
};
