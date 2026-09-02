const request = require('supertest');
const app = require('../app');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

const createProduct = (overrides = {}) =>
  Product.create({
    name: 'Ballon Football',
    description: 'Ballon officiel',
    price: 50,
    category: 'Football',
    subcategory: 'Ballons',
    stock: 10,
    isActive: true,
    ...overrides,
  });

const validAddress = {
  fullName: 'Jean Dupont',
  address: '1 rue de la Paix',
  city: 'Tunis',
  phone: '12345678',
  email: 'jean@example.com',
};

describe('Commandes', () => {
  describe('POST /api/orders/check-stock', () => {
    it('confirme la disponibilité quand le stock suffit', async () => {
      const product = await createProduct({ stock: 5 });
      const res = await request(app)
        .post('/api/orders/check-stock')
        .send({ items: [{ productId: product._id, quantity: 3 }] });
      expect(res.body.allAvailable).toBe(true);
    });

    it('signale l\'indisponibilité quand le stock est insuffisant', async () => {
      const product = await createProduct({ stock: 2 });
      const res = await request(app)
        .post('/api/orders/check-stock')
        .send({ items: [{ productId: product._id, quantity: 5 }] });
      expect(res.body.allAvailable).toBe(false);
      expect(res.body.items[0].availableStock).toBe(2);
    });
  });

  describe('POST /api/orders', () => {
    it('crée une commande et décrémente le stock de façon atomique', async () => {
      const product = await createProduct({ stock: 10, price: 25 });
      const res = await request(app)
        .post('/api/orders')
        .send({
          orderItems: [{ productId: product._id, name: product.name, price: 25, quantity: 3 }],
          shippingAddress: validAddress,
          paymentMethod: 'cash',
        });

      expect(res.status).toBe(201);
      const updated = await Product.findById(product._id);
      expect(updated.stock).toBe(7);
    });

    it('refuse la commande et laisse le stock intact si la quantité dépasse le stock disponible', async () => {
      const product = await createProduct({ stock: 2 });
      const res = await request(app)
        .post('/api/orders')
        .send({
          orderItems: [{ productId: product._id, name: product.name, price: 50, quantity: 5 }],
          shippingAddress: validAddress,
          paymentMethod: 'cash',
        });

      expect(res.status).toBe(409);
      const unchanged = await Product.findById(product._id);
      expect(unchanged.stock).toBe(2);
    });

    it('empêche la survente lors de deux commandes concurrentes sur le même stock limité', async () => {
      const product = await createProduct({ stock: 1 });
      const payload = {
        orderItems: [{ productId: product._id, name: product.name, price: 50, quantity: 1 }],
        shippingAddress: validAddress,
        paymentMethod: 'cash',
      };

      const [res1, res2] = await Promise.all([
        request(app).post('/api/orders').send(payload),
        request(app).post('/api/orders').send(payload),
      ]);

      const statuses = [res1.status, res2.status].sort();
      expect(statuses).toEqual([201, 409]);

      const finalProduct = await Product.findById(product._id);
      expect(finalProduct.stock).toBe(0);
    });

    it('applique un code promo valide au total', async () => {
      const product = await createProduct({ price: 100, stock: 10 });
      await Coupon.create({ code: 'PROMO10', type: 'percent', value: 10, minOrderAmount: 0 });

      const res = await request(app)
        .post('/api/orders')
        .send({
          orderItems: [{ productId: product._id, name: product.name, price: 100, quantity: 1 }],
          shippingAddress: validAddress,
          paymentMethod: 'cash',
          couponCode: 'PROMO10',
        });

      expect(res.status).toBe(201);
      expect(res.body.order.discountAmount).toBe(10);
      expect(res.body.order.subtotal).toBe(100);
    });

    it('rejette un article sans productId (validation)', async () => {
      const res = await request(app)
        .post('/api/orders')
        .send({
          orderItems: [{ name: 'Sans id', price: 50, quantity: 1 }],
          shippingAddress: validAddress,
          paymentMethod: 'cash',
        });
      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/orders/:id/cancel', () => {
    it('restaure le stock lors de l\'annulation d\'une commande', async () => {
      const product = await createProduct({ stock: 10 });
      const createRes = await request(app)
        .post('/api/orders')
        .send({
          orderItems: [{ productId: product._id, name: product.name, price: 50, quantity: 4 }],
          shippingAddress: validAddress,
          paymentMethod: 'cash',
        });

      const orderId = createRes.body.order._id;
      const afterOrder = await Product.findById(product._id);
      expect(afterOrder.stock).toBe(6);

      const cancelRes = await request(app).put(`/api/orders/${orderId}/cancel`).send({ reason: 'Changement d\'avis' });
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.order.status).toBe('cancelled');

      const afterCancel = await Product.findById(product._id);
      expect(afterCancel.stock).toBe(10);
    });

    it('refuse d\'annuler une commande déjà expédiée', async () => {
      const product = await createProduct({ stock: 10 });
      const createRes = await request(app)
        .post('/api/orders')
        .send({
          orderItems: [{ productId: product._id, name: product.name, price: 50, quantity: 1 }],
          shippingAddress: validAddress,
          paymentMethod: 'cash',
        });
      const orderId = createRes.body.order._id;

      const Order = require('../models/Order');
      await Order.updateOne({ _id: orderId }, { status: 'shipped' });

      const cancelRes = await request(app).put(`/api/orders/${orderId}/cancel`).send({});
      expect(cancelRes.status).toBe(400);
    });
  });
});
