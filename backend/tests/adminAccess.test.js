// Non-régression : l'ajout de l'authentification Google / OTP ne doit pas affaiblir le contrôle d'accès Admin.
const request = require('supertest');
const app = require('../app');
const User = require('../models/User');

const login = async (email, password) => (await request(app).post('/api/auth/login').send({ email, password })).body;

describe('Contrôle d\'accès Admin', () => {
  beforeEach(async () => {
    await User.create({ firstName: 'Ad', lastName: 'Min', email: 'admin@example.com', password: 'adminpass1', role: 'admin' });
    await User.create({ firstName: 'Us', lastName: 'Er', email: 'user@example.com', password: 'userpass1' });
  });

  it('le login admin renvoie le rôle « admin » (déterminé par le serveur)', async () => {
    const body = await login('admin@example.com', 'adminpass1');
    expect(body.user.role).toBe('admin');
  });

  it('le login utilisateur renvoie le rôle « user »', async () => {
    const body = await login('user@example.com', 'userpass1');
    expect(body.user.role).toBe('user');
  });

  it('refuse les routes admin sans jeton (401)', async () => {
    const res = await request(app).get('/api/admin/stats');
    expect(res.status).toBe(401);
  });

  it('refuse les routes admin à un utilisateur simple (403)', async () => {
    const { token } = await login('user@example.com', 'userpass1');
    const res = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('autorise un admin sur les routes admin', async () => {
    const { token } = await login('admin@example.com', 'adminpass1');
    const res = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  it('un jeton de réinitialisation de mot de passe ne donne aucun accès admin/utilisateur', async () => {
    const jwt = require('jsonwebtoken');
    const resetLike = jwt.sign({ rid: 'x', purpose: 'password-reset' }, process.env.JWT_SECRET, { expiresIn: '10m' });
    const res = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${resetLike}`);
    expect([401, 403]).toContain(res.status);
  });
});
