const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// Routes de développement uniquement (montées seulement si NODE_ENV=development, voir server.js)

router.get('/orders', async (req, res, next) => {
  try {
    const orders = await Order.find().sort('-createdAt');
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
});

router.post('/create-test-order', async (req, res, next) => {
  try {
    const order = await Order.create({
      orderNumber: `TEST-${Date.now().toString().slice(-6)}`,
      items: [{ name: 'Produit Test', price: 100, quantity: 2, image: '' }],
      shippingAddress: { fullName: 'Test User', street: 'Adresse test', city: 'Tunis', country: 'Tunisie', email: 'test@example.com' },
      subtotal: 200,
      tax: 38,
      shippingCost: 10,
      total: 248,
      paymentMethod: 'cash',
      status: 'pending',
    });
    res.json({ success: true, message: 'Commande test créée', order });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
