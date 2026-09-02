const request = require('supertest');
const app = require('../app');
const Coupon = require('../models/Coupon');
const User = require('../models/User');

describe('Codes promo', () => {
  describe('POST /api/coupons/validate', () => {
    it('valide un code actif et calcule la réduction en pourcentage', async () => {
      await Coupon.create({ code: 'SUMMER20', type: 'percent', value: 20, minOrderAmount: 0 });
      const res = await request(app).post('/api/coupons/validate').send({ code: 'summer20', subtotal: 100 });
      expect(res.status).toBe(200);
      expect(res.body.discountAmount).toBe(20);
    });

    it('refuse un code expiré', async () => {
      await Coupon.create({ code: 'OLD', type: 'fixed', value: 10, expiresAt: new Date(Date.now() - 86400000) });
      const res = await request(app).post('/api/coupons/validate').send({ code: 'OLD', subtotal: 100 });
      expect(res.status).toBe(400);
    });

    it('refuse un code sous le montant minimum de commande', async () => {
      await Coupon.create({ code: 'MIN100', type: 'fixed', value: 10, minOrderAmount: 100 });
      const res = await request(app).post('/api/coupons/validate').send({ code: 'MIN100', subtotal: 50 });
      expect(res.status).toBe(400);
    });

    it('refuse un code ayant atteint sa limite d\'utilisation', async () => {
      await Coupon.create({ code: 'LIMITED', type: 'fixed', value: 10, maxUses: 1, usedCount: 1 });
      const res = await request(app).post('/api/coupons/validate').send({ code: 'LIMITED', subtotal: 100 });
      expect(res.status).toBe(400);
    });

    it('refuse un code inexistant', async () => {
      const res = await request(app).post('/api/coupons/validate').send({ code: 'INCONNU', subtotal: 100 });
      expect(res.status).toBe(404);
    });
  });

  describe('Gestion admin', () => {
    it('refuse la création d\'un coupon sans droits admin', async () => {
      const res = await request(app).post('/api/coupons').send({ code: 'FREE', type: 'fixed', value: 100 });
      expect(res.status).toBe(401);
    });

    it('autorise un admin à créer et supprimer un coupon', async () => {
      await User.create({ firstName: 'Admin', lastName: 'T', email: 'admin2@example.com', password: 'password123', role: 'admin' });
      const login = await request(app).post('/api/auth/login').send({ email: 'admin2@example.com', password: 'password123' });

      const createRes = await request(app)
        .post('/api/coupons')
        .set('Authorization', `Bearer ${login.body.token}`)
        .send({ code: 'ADMIN10', type: 'percent', value: 10 });
      expect(createRes.status).toBe(201);

      const deleteRes = await request(app)
        .delete(`/api/coupons/${createRes.body.coupon._id}`)
        .set('Authorization', `Bearer ${login.body.token}`);
      expect(deleteRes.status).toBe(200);
    });
  });
});
