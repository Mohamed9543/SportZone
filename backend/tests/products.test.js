const request = require('supertest');
const app = require('../app');
const Product = require('../models/Product');
const User = require('../models/User');

const createProduct = (overrides = {}) =>
  Product.create({
    name: 'Ballon Football',
    description: 'Ballon officiel de match',
    price: 50,
    category: 'Football',
    subcategory: 'Ballons',
    brand: 'Nike',
    stock: 10,
    isActive: true,
    ...overrides,
  });

const registerAdmin = async () => {
  const user = await User.create({
    firstName: 'Admin',
    lastName: 'Test',
    email: 'admin@example.com',
    password: 'password123',
    role: 'admin',
  });
  const res = await request(app).post('/api/auth/login').send({ email: 'admin@example.com', password: 'password123' });
  return { user, token: res.body.token };
};

describe('Produits', () => {
  describe('GET /api/products', () => {
    it('liste uniquement les produits actifs', async () => {
      await createProduct({ name: 'Actif', isActive: true });
      await createProduct({ name: 'Inactif', isActive: false });
      const res = await request(app).get('/api/products');
      expect(res.status).toBe(200);
      expect(res.body.products).toHaveLength(1);
      expect(res.body.products[0].name).toBe('Actif');
    });

    it('filtre par catégorie', async () => {
      await createProduct({ category: 'Football' });
      await createProduct({ name: 'Lunettes', category: 'Natation', subcategory: 'Lunettes' });
      const res = await request(app).get('/api/products?category=Natation');
      expect(res.body.products).toHaveLength(1);
      expect(res.body.products[0].category).toBe('Natation');
    });

    it('filtre par fourchette de prix', async () => {
      await createProduct({ name: 'Pas cher', price: 20 });
      await createProduct({ name: 'Cher', price: 500 });
      const res = await request(app).get('/api/products?minPrice=100');
      expect(res.body.products).toHaveLength(1);
      expect(res.body.products[0].name).toBe('Cher');
    });

    it('trie par prix croissant', async () => {
      await createProduct({ name: 'B', price: 200 });
      await createProduct({ name: 'A', price: 50 });
      const res = await request(app).get('/api/products?sort=price-asc');
      expect(res.body.products.map((p) => p.name)).toEqual(['A', 'B']);
    });

    it('pagine les résultats', async () => {
      for (let i = 0; i < 5; i++) await createProduct({ name: `P${i}` });
      const res = await request(app).get('/api/products?page=1&limit=2');
      expect(res.body.products).toHaveLength(2);
      expect(res.body.total).toBe(5);
      expect(res.body.totalPages).toBe(3);
    });

    it('filtre les produits en promotion (onSale)', async () => {
      await createProduct({ name: 'Normal', price: 50 });
      await createProduct({ name: 'Promo', price: 30, compareAtPrice: 60 });
      const res = await request(app).get('/api/products?onSale=true');
      expect(res.body.products).toHaveLength(1);
      expect(res.body.products[0].name).toBe('Promo');
    });
  });

  describe('POST /api/products', () => {
    it('refuse la création sans authentification', async () => {
      const res = await request(app).post('/api/products').field('name', 'Test').field('price', '10');
      expect(res.status).toBe(401);
    });

    it('refuse la création pour un utilisateur non-admin', async () => {
      await request(app).post('/api/auth/register').send({ firstName: 'U', lastName: 'Ser', email: 'user@example.com', password: 'password123' });
      const login = await request(app).post('/api/auth/login').send({ email: 'user@example.com', password: 'password123' });
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${login.body.token}`)
        .field('name', 'Test')
        .field('price', '10')
        .field('category', 'Football')
        .field('subcategory', 'Ballons');
      expect(res.status).toBe(403);
    });

    it('crée un produit pour un admin', async () => {
      const { token } = await registerAdmin();
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .field('name', 'Nouveau produit')
        .field('description', 'Un excellent ballon de football')
        .field('price', '99.99')
        .field('category', 'Football')
        .field('subcategory', 'Ballons')
        .field('stock', '20');
      expect(res.status).toBe(201);
      expect(res.body.product.name).toBe('Nouveau produit');
    });

    it('refuse un produit sans prix', async () => {
      const { token } = await registerAdmin();
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .field('name', 'Sans prix')
        .field('category', 'Football')
        .field('subcategory', 'Ballons');
      expect(res.status).toBe(400);
    });
  });

  describe('DELETE /api/products/:id', () => {
    it('désactive le produit (suppression logique) plutôt que de le retirer de la base', async () => {
      const { token } = await registerAdmin();
      const product = await createProduct();
      const res = await request(app).delete(`/api/products/${product._id}`).set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      const stillExists = await Product.findById(product._id);
      expect(stillExists).not.toBeNull();
      expect(stillExists.isActive).toBe(false);
    });
  });
});
