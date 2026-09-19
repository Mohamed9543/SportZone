// La vérification Google est simulée : on teste la logique serveur (compte existant / nouveau / rôle / refus).
jest.mock('../utils/googleAuth', () => ({
  verifyGoogleIdToken: jest.fn(),
  allowedClientIds: () => ['test-client-id'],
}));

const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { verifyGoogleIdToken } = require('../utils/googleAuth');

const identity = (over = {}) => ({
  googleId: 'google-sub-123',
  email: 'nouvel.utilisateur@gmail.com',
  emailVerified: true,
  firstName: 'Nouvel',
  lastName: 'Utilisateur',
  name: 'Nouvel Utilisateur',
  picture: 'https://example.com/a.png',
  ...over,
});
const google = (idToken = 'token') => request(app).post('/api/auth/google').send({ idToken });

describe('Connexion Google', () => {
  beforeEach(() => verifyGoogleIdToken.mockReset());

  it('crée un nouveau compte avec le rôle « user » et renvoie le JWT de l\'application', async () => {
    verifyGoogleIdToken.mockResolvedValue(identity());
    const res = await google();
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('user');
    expect(res.body.user.email).toBe('nouvelutilisateur@gmail.com'); // normalisé comme l'inscription
    const stored = await User.findOne({ email: 'nouvelutilisateur@gmail.com' }).select('+password +googleId');
    expect(stored.role).toBe('user');
    expect(stored.googleId).toBe('google-sub-123');
    expect(stored.password).toBeUndefined(); // pas de mot de passe aléatoire inutilisable
  });

  it('ne crée pas de doublon entre inscription classique et Google pour une adresse Gmail avec points', async () => {
    await request(app).post('/api/auth/register').send({ firstName: 'Sam', lastName: 'Li', email: 'sam.li@gmail.com', password: 'motdepasse1' });
    verifyGoogleIdToken.mockResolvedValue(identity({ email: 'sam.li@gmail.com', googleId: 'g-sam' }));
    const res = await google();
    expect(res.status).toBe(200);
    expect(await User.countDocuments({})).toBe(1);
  });

  it('ignore tout rôle fourni par le client', async () => {
    verifyGoogleIdToken.mockResolvedValue(identity());
    const res = await request(app).post('/api/auth/google').send({ idToken: 'token', role: 'admin' });
    expect(res.body.user.role).toBe('user');
  });

  it('connecte le compte existant sans créer de doublon (email/mot de passe déjà présent)', async () => {
    await request(app).post('/api/auth/register').send({ firstName: 'Ali', lastName: 'Ben', email: 'ali@gmail.com', password: 'motdepasse1' });
    verifyGoogleIdToken.mockResolvedValue(identity({ email: 'ali@gmail.com', googleId: 'g-ali' }));
    const res = await google();
    expect(res.status).toBe(200);
    expect(await User.countDocuments({ email: 'ali@gmail.com' })).toBe(1);
    // Le mot de passe existant reste utilisable
    const login = await request(app).post('/api/auth/login').send({ email: 'ali@gmail.com', password: 'motdepasse1' });
    expect(login.status).toBe(200);
  });

  it('ne promeut jamais un utilisateur en admin, et laisse un admin existant admin', async () => {
    await User.create({ firstName: 'Ad', lastName: 'Min', email: 'admin@gmail.com', password: 'motdepasse1', role: 'admin' });
    verifyGoogleIdToken.mockResolvedValue(identity({ email: 'admin@gmail.com', googleId: 'g-admin' }));
    const res = await google();
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('admin'); // rôle décidé par le serveur, inchangé
  });

  it('refuse un jeton Google invalide', async () => {
    verifyGoogleIdToken.mockRejectedValue(new Error('Wrong recipient'));
    const res = await google('faux');
    expect(res.status).toBe(401);
  });

  it('refuse une adresse Google non vérifiée', async () => {
    verifyGoogleIdToken.mockResolvedValue(identity({ emailVerified: false }));
    const res = await google();
    expect(res.status).toBe(401);
  });

  it('refuse un compte bloqué', async () => {
    await User.create({ firstName: 'Bl', lastName: 'Oque', email: 'bloque@gmail.com', password: 'motdepasse1', isBlocked: true });
    verifyGoogleIdToken.mockResolvedValue(identity({ email: 'bloque@gmail.com', googleId: 'g-bl' }));
    const res = await google();
    expect(res.status).toBe(403);
  });

  it('exige un idToken', async () => {
    const res = await request(app).post('/api/auth/google').send({});
    expect(res.status).toBe(400);
  });

  it('un compte Google sans mot de passe ne peut pas se connecter avec un mot de passe (message clair)', async () => {
    verifyGoogleIdToken.mockResolvedValue(identity());
    await google();
    const res = await request(app).post('/api/auth/login').send({ email: 'nouvel.utilisateur@gmail.com', password: 'nimportequoi' });
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('GOOGLE_ACCOUNT');
  });
});
