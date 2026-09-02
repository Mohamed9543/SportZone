const request = require('supertest');
const app = require('../app');
const User = require('../models/User');

describe('Auth', () => {
  const validUser = {
    firstName: 'Jean',
    lastName: 'Dupont',
    email: 'jean.dupont@example.com',
    password: 'password123',
  };

  describe('POST /api/auth/register', () => {
    it('crée un compte avec des données valides', async () => {
      const res = await request(app).post('/api/auth/register').send(validUser);
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe(validUser.email);
      expect(res.body.user.password).toBeUndefined();
    });

    it('refuse un email déjà utilisé', async () => {
      await request(app).post('/api/auth/register').send(validUser);
      const res = await request(app).post('/api/auth/register').send(validUser);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('refuse un email invalide', async () => {
      const res = await request(app).post('/api/auth/register').send({ ...validUser, email: 'pas-un-email' });
      expect(res.status).toBe(400);
    });

    it('refuse un mot de passe trop court', async () => {
      const res = await request(app).post('/api/auth/register').send({ ...validUser, password: '123' });
      expect(res.status).toBe(400);
    });

    it('ne stocke jamais le mot de passe en clair', async () => {
      await request(app).post('/api/auth/register').send(validUser);
      const stored = await User.findOne({ email: validUser.email }).select('+password');
      expect(stored.password).not.toBe(validUser.password);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send(validUser);
    });

    it('connecte avec les bons identifiants', async () => {
      const res = await request(app).post('/api/auth/login').send({ email: validUser.email, password: validUser.password });
      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
    });

    it('refuse un mauvais mot de passe', async () => {
      const res = await request(app).post('/api/auth/login').send({ email: validUser.email, password: 'wrongpassword' });
      expect(res.status).toBe(401);
    });

    it('refuse un email inconnu', async () => {
      const res = await request(app).post('/api/auth/login').send({ email: 'inconnu@example.com', password: 'password123' });
      expect(res.status).toBe(401);
    });

    it('refuse la connexion d\'un compte bloqué', async () => {
      await User.updateOne({ email: validUser.email }, { isBlocked: true });
      const res = await request(app).post('/api/auth/login').send({ email: validUser.email, password: validUser.password });
      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/auth/profile', () => {
    it('refuse l\'accès sans token', async () => {
      const res = await request(app).get('/api/auth/profile');
      expect(res.status).toBe(401);
    });

    it('retourne le profil avec un token valide', async () => {
      const { body } = await request(app).post('/api/auth/register').send(validUser);
      const res = await request(app).get('/api/auth/profile').set('Authorization', `Bearer ${body.token}`);
      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe(validUser.email);
    });

    it('révoque l\'accès dès qu\'un compte est bloqué, même avec un token déjà émis', async () => {
      const { body } = await request(app).post('/api/auth/register').send(validUser);
      await User.updateOne({ email: validUser.email }, { isBlocked: true });
      const res = await request(app).get('/api/auth/profile').set('Authorization', `Bearer ${body.token}`);
      expect(res.status).toBe(403);
    });
  });
});
