const User = require('../models/User');
const { generateToken } = require('../middlewares/auth');
const { verifyGoogleIdToken } = require('../utils/googleAuth');
const validator = require('validator');
const { getUserResponse } = require('./authController');

// POST /api/auth/google  { idToken }
// Le client envoie le jeton d'identité Google ; le serveur le vérifie lui-même puis émet le JWT de l'application.
// Le rôle n'est JAMAIS fourni par le client : un nouveau compte Google est toujours « user ».
const googleLogin = async (req, res) => {
  let identity;
  try {
    identity = await verifyGoogleIdToken(req.body.idToken);
  } catch (error) {
    if (error.code === 'GOOGLE_NOT_CONFIGURED') {
      console.error(error.message);
      return res.status(503).json({ success: false, message: 'La connexion Google est indisponible pour le moment.' });
    }
    return res.status(401).json({ success: false, message: 'Connexion Google invalide. Veuillez réessayer.' });
  }

  try {
    if (!identity.email || !identity.emailVerified) {
      return res.status(401).json({ success: false, message: "L'adresse email de ce compte Google n'est pas vérifiée." });
    }

    // Même normalisation que l'inscription/le login (express-validator normalizeEmail) : évite les doublons
    // (ex. Gmail ignore les points : prenom.nom@gmail.com == prenomnom@gmail.com).
    const email = validator.normalizeEmail(identity.email) || identity.email;

    let user = await User.findOne({ googleId: identity.googleId }).select('+googleId');
    if (!user) user = await User.findOne({ email }).select('+googleId');

    if (user) {
      // Compte existant (email/mot de passe ou déjà Google) : pas de doublon, on lie l'identité Google si besoin.
      if (!user.googleId) {
        user.googleId = identity.googleId;
        if (!user.avatar && identity.picture) user.avatar = identity.picture;
        user.isVerified = true;
        await user.save();
      } else if (user.googleId !== identity.googleId) {
        return res.status(409).json({ success: false, message: 'Cet email est associé à un autre compte Google.' });
      }
    } else {
      user = await User.create({
        firstName: identity.firstName || identity.name.split(' ')[0] || 'Utilisateur',
        lastName: identity.lastName || identity.name.split(' ').slice(1).join(' ') || '-',
        email,
        googleId: identity.googleId,
        authProvider: 'google',
        avatar: identity.picture,
        isVerified: true,
        role: 'user',
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({ success: false, message: 'Ce compte a été suspendu. Contactez le support.' });
    }

    const token = generateToken(user._id);
    return res.json({ success: true, message: 'Connexion réussie', token, user: getUserResponse(user) });
  } catch (error) {
    console.error('googleLogin error:', error);
    return res.status(500).json({ success: false, message: 'Erreur lors de la connexion Google' });
  }
};

module.exports = { googleLogin };
