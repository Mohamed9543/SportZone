const { OAuth2Client } = require('google-auth-library');

// Identifiants OAuth acceptés comme « audience » du jeton Google (ce ne sont pas des secrets).
// GOOGLE_CLIENT_ID peut contenir plusieurs valeurs séparées par des virgules (web, Android, iOS).
const allowedClientIds = () =>
  [process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_ANDROID_CLIENT_ID, process.env.GOOGLE_IOS_CLIENT_ID]
    .filter(Boolean)
    .flatMap((v) => v.split(','))
    .map((v) => v.trim())
    .filter(Boolean);

let client;

// Vérifie la signature, l'émetteur, l'expiration ET l'audience du jeton Google (Google ID token).
// Retourne l'identité Google vérifiée ; lève une erreur si le jeton est invalide.
const verifyGoogleIdToken = async (idToken) => {
  const audience = allowedClientIds();
  if (audience.length === 0) {
    const err = new Error('GOOGLE_CLIENT_ID non configuré côté serveur');
    err.code = 'GOOGLE_NOT_CONFIGURED';
    throw err;
  }
  client = client || new OAuth2Client();
  const ticket = await client.verifyIdToken({ idToken, audience });
  const payload = ticket.getPayload();
  return {
    googleId: payload.sub,
    email: payload.email ? payload.email.toLowerCase() : null,
    emailVerified: payload.email_verified === true,
    firstName: payload.given_name || '',
    lastName: payload.family_name || '',
    name: payload.name || '',
    picture: payload.picture || '',
  };
};

module.exports = { verifyGoogleIdToken, allowedClientIds };
