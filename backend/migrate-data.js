// Migration ponctuelle : bascule les données des fichiers JSON plats (users.json, products.json,
// orders.json) vers MongoDB. À exécuter une seule fois après avoir configuré MONGODB_URI dans .env.
//   node migrate-data.js
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

const loadJson = (file, fallback = []) => {
  const filePath = path.join(__dirname, file);
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
};

const run = async () => {
  await connectDB();

  const usersJson = loadJson('users.json');
  const productsJson = loadJson('products.json');
  const ordersJson = loadJson('orders.json');

  console.log(`\n📦 Migration : ${usersJson.length} utilisateurs, ${productsJson.length} produits, ${ordersJson.length} commandes\n`);

  // ---------- Produits ----------
  const productIdMap = new Map(); // ancien _id string -> nouvel ObjectId
  await Product.deleteMany({});
  for (const p of productsJson) {
    const doc = await Product.create({
      name: p.name,
      description: p.description || '',
      shortDescription: p.shortDescription || '',
      price: p.price,
      category: p.category || p.cat || 'Musculation',
      subcategory: p.subcategory || p.sub || 'Autre',
      brand: p.brand || 'SportZone',
      stock: p.stock ?? 0,
      images: p.images || [],
      isFeatured: !!p.isFeatured,
      isActive: p.status !== 'inactive',
      rating: p.rating ?? 4.5,
      reviewsCount: p.reviewsCount ?? 0,
      createdAt: p.createdAt ? new Date(p.createdAt) : new Date(),
    });
    productIdMap.set(p._id || p.id, doc._id);
  }
  console.log(`✅ ${productIdMap.size} produits migrés`);

  // ---------- Utilisateurs (insertion brute pour préserver les mots de passe déjà hashés) ----------
  const userIdMap = new Map();
  await User.deleteMany({});
  if (usersJson.length > 0) {
    const docs = usersJson.map((u) => {
      const _id = new mongoose.Types.ObjectId();
      userIdMap.set(u._id || u.id, _id);
      userIdMap.set(u.email?.toLowerCase(), _id);
      return {
        _id,
        firstName: u.firstName || 'Utilisateur',
        lastName: u.lastName || '',
        email: (u.email || '').toLowerCase(),
        password: u.password,
        phone: u.phone || '',
        role: u.role || 'user',
        avatar: u.avatar || '',
        isVerified: u.isVerified ?? true,
        wishlist: [],
        addresses: [],
        createdAt: u.createdAt ? new Date(u.createdAt) : new Date(),
        updatedAt: new Date(),
      };
    });
    await User.collection.insertMany(docs);
  }
  console.log(`✅ ${userIdMap.size ? usersJson.length : 0} utilisateurs migrés`);

  // ---------- Commandes ----------
  await Order.deleteMany({});
  if (ordersJson.length > 0) {
    const docs = ordersJson.map((o, index) => {
      const items = (o.products || o.items || []).map((item) => ({
        product: productIdMap.get(item._id || item.product) || undefined,
        name: item.name || 'Produit',
        price: item.price || 0,
        quantity: item.quantity || 1,
        image: item.image || '',
      }));
      const subtotal = o.itemsPrice ?? o.subtotal ?? items.reduce((s, i) => s + i.price * i.quantity, 0);
      const total = o.totalPrice ?? o.total ?? subtotal;
      const status = o.status || 'pending';
      const createdAt = o.createdAt ? new Date(o.createdAt) : new Date();

      return {
        _id: new mongoose.Types.ObjectId(),
        user: userIdMap.get(o.user?.email?.toLowerCase()) || undefined,
        guestEmail: !userIdMap.get(o.user?.email?.toLowerCase()) ? o.email || o.user?.email : undefined,
        orderNumber: o.orderNumber || `MG-MIGR-${1000 + index}`,
        items,
        shippingAddress: {
          fullName: o.customer || o.shippingAddress?.fullName || '',
          street: o.address || o.shippingAddress?.address || o.shippingAddress?.street || '',
          city: o.city || o.shippingAddress?.city || '',
          zipCode: o.postalCode || o.shippingAddress?.postalCode || '',
          country: o.shippingAddress?.country || 'Tunisie',
          phone: o.phone || '',
          email: o.email || o.user?.email || '',
        },
        subtotal,
        shippingCost: o.shippingPrice ?? 0,
        tax: o.taxPrice ?? 0,
        total,
        paymentMethod: o.paymentMethod || 'cash',
        status,
        statusHistory: [{ status, date: createdAt }],
        isPaid: !!o.isPaid,
        isDelivered: !!o.isDelivered,
        createdAt,
        updatedAt: o.updatedAt ? new Date(o.updatedAt) : createdAt,
      };
    });
    await Order.collection.insertMany(docs);
  }
  console.log(`✅ ${ordersJson.length} commandes migrées`);

  console.log('\n🎉 Migration terminée avec succès.\n');
  process.exit(0);
};

run().catch((err) => {
  console.error('❌ Erreur de migration:', err);
  process.exit(1);
});
