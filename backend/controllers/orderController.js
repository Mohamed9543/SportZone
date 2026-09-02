const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const { notify } = require('./notificationController');

const SHIPPING_RATES = { standard: 10, express: 25, pickup: 0 };
const FREE_SHIPPING_THRESHOLD = 100;
const TAX_RATE = 0.19;

// Décrémente le stock de chaque article de façon atomique ; annule (restock) tout ce qui a déjà
// été décrémenté si un article n'a pas assez de stock, pour éviter la survente en cas de requêtes concurrentes.
const reserveStock = async (items) => {
  const applied = [];
  for (const item of items) {
    const product = await Product.findById(item.productId ?? item.product);
    if (!product) {
      await rollbackStock(applied);
      return { ok: false, message: `Produit introuvable : ${item.name || item.productId}` };
    }

    let filter = { _id: product._id };
    let update;
    if (product.variants && product.variants.length > 0) {
      filter['variants.size'] = item.size || null;
      filter['variants.color'] = item.color || null;
      filter['variants.stock'] = { $gte: item.quantity };
      update = { $inc: { 'variants.$.stock': -item.quantity } };
    } else {
      filter.stock = { $gte: item.quantity };
      update = { $inc: { stock: -item.quantity } };
    }

    const updated = await Product.findOneAndUpdate(filter, update, { new: true });
    if (!updated) {
      await rollbackStock(applied);
      return { ok: false, message: `Stock insuffisant pour "${product.name}"${item.size ? ` (taille ${item.size})` : ''}` };
    }
    applied.push({ productId: product._id, size: item.size, color: item.color, quantity: item.quantity });
  }
  return { ok: true, applied };
};

const rollbackStock = async (applied) => {
  for (const item of applied) {
    const product = await Product.findById(item.productId);
    if (!product) continue;
    if (product.variants && product.variants.length > 0) {
      await Product.updateOne(
        { _id: item.productId, 'variants.size': item.size || null, 'variants.color': item.color || null },
        { $inc: { 'variants.$.stock': item.quantity } }
      );
    } else {
      await Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } });
    }
  }
};

// @desc    Vérifier le stock disponible pour une liste d'articles (utilisé par le panier avant checkout)
const checkStock = async (req, res, next) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ success: false, error: 'items requis' });
    }

    const results = await Promise.all(
      items.map(async (item) => {
        const product = await Product.findById(item.productId);
        if (!product || !product.isActive) {
          return { productId: item.productId, available: false, availableStock: 0, message: 'Produit indisponible' };
        }
        const availableStock = product.stockFor(item.size, item.color);
        return {
          productId: item.productId,
          size: item.size,
          color: item.color,
          available: availableStock >= item.quantity,
          availableStock,
        };
      })
    );

    res.json({ success: true, allAvailable: results.every((r) => r.available), items: results });
  } catch (error) {
    next(error);
  }
};

// @desc    Créer une nouvelle commande
const createOrder = async (req, res, next) => {
  try {
    const { orderItems, shippingAddress, shippingMethod, pickupStore, paymentMethod, couponCode, cardLast4, cardBrand } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ success: false, error: 'Aucun article dans la commande' });
    }

    if (shippingMethod === 'pickup') {
      if (!pickupStore) {
        return res.status(400).json({ success: false, error: 'Veuillez choisir un magasin pour le retrait' });
      }
      const Store = require('../models/Store');
      const store = await Store.findById(pickupStore);
      if (!store || !store.isActive) {
        return res.status(400).json({ success: false, error: 'Magasin de retrait invalide' });
      }
    }

    const stockResult = await reserveStock(
      orderItems.map((i) => ({ productId: i.productId || i.product, name: i.name, size: i.size, color: i.color, quantity: i.qty || i.quantity || 1 }))
    );
    if (!stockResult.ok) {
      return res.status(409).json({ success: false, error: stockResult.message });
    }

    const subtotal = orderItems.reduce((sum, item) => sum + (item.price || 0) * (item.qty || item.quantity || 1), 0);
    const shippingCost = SHIPPING_RATES[shippingMethod] ?? (subtotal > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_RATES.standard);

    let discountAmount = 0;
    let appliedCoupon = null;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
      if (coupon) {
        const validity = coupon.isValidFor(subtotal);
        if (validity.valid) {
          discountAmount = coupon.computeDiscount(subtotal);
          appliedCoupon = coupon;
        }
      }
    }

    const tax = Math.round((subtotal - discountAmount) * TAX_RATE * 100) / 100;
    const total = Math.max(0, subtotal - discountAmount + shippingCost + tax);

    let order;
    try {
      order = await Order.create({
        user: req.user?._id,
        guestEmail: !req.user ? shippingAddress?.email : undefined,
        items: orderItems.map((item) => ({
          product: item.productId || item.product,
          name: item.name,
          price: item.price,
          quantity: item.qty || item.quantity || 1,
          image: item.image,
          size: item.size,
          color: item.color,
        })),
        shippingAddress: {
          fullName: shippingAddress?.fullName,
          street: shippingAddress?.address || shippingAddress?.street,
          city: shippingAddress?.city,
          zipCode: shippingAddress?.postalCode || shippingAddress?.zipCode,
          country: shippingAddress?.country || 'Tunisie',
          phone: shippingAddress?.phone,
          email: shippingAddress?.email,
        },
        shippingMethod: shippingMethod || 'standard',
        pickupStore: shippingMethod === 'pickup' ? pickupStore : undefined,
        subtotal,
        shippingCost,
        tax,
        couponCode: appliedCoupon?.code,
        discountAmount,
        total,
        paymentMethod: paymentMethod || 'cash',
        cardLast4,
        cardBrand,
        status: 'pending',
      });
    } catch (createError) {
      // La commande n'a pas pu être enregistrée : on remet le stock réservé avant de propager l'erreur.
      await rollbackStock(stockResult.applied);
      throw createError;
    }

    if (appliedCoupon) {
      appliedCoupon.usedCount += 1;
      await appliedCoupon.save();
    }

    res.status(201).json({ success: true, message: 'Commande créée avec succès', order });
  } catch (error) {
    next(error);
  }
};

// @desc    Toutes les commandes (admin)
const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort('-createdAt');
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Commandes de l'utilisateur connecté
const getMyOrders = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.json({ success: true, count: 0, orders: [] });
    }
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

const findOrder = (id) => {
  const byId = mongoose.isValidObjectId(id) ? { _id: id } : null;
  return Order.findOne(byId ? { $or: [byId, { orderNumber: id }] } : { orderNumber: id });
};

// @desc    Commande par ID ou numéro
const getOrderById = async (req, res, next) => {
  try {
    const order = await findOrder(req.params.id).then((o) => o?.populate('pickupStore'));
    if (!order) {
      return res.status(404).json({ success: false, error: 'Commande non trouvée' });
    }
    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Mettre à jour le statut d'une commande
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, trackingNumber, carrier } = req.body;
    if (!Order.STATUS_VALUES.includes(status)) {
      return res.status(400).json({ success: false, error: 'Statut invalide' });
    }

    const order = await findOrder(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Commande non trouvée' });
    }

    order.status = status;
    order.statusHistory.push({ status, date: new Date(), note });
    if (trackingNumber) order.trackingNumber = trackingNumber;
    if (carrier) order.carrier = carrier;
    if (status === 'delivered') {
      order.isDelivered = true;
      order.deliveredAt = new Date();
    }
    if (status === 'cancelled' && !order.cancelledAt) {
      order.cancelledAt = new Date();
      await rollbackStock(
        order.items.map((i) => ({ productId: i.product, size: i.size, color: i.color, quantity: i.quantity }))
      );
    }

    await order.save();

    const NOTIF_BY_STATUS = {
      confirmed: ['order_confirmed', 'Commande confirmée', `Votre commande ${order.orderNumber} a été confirmée.`],
      shipped: ['order_shipped', 'Commande expédiée', `Votre commande ${order.orderNumber} a été expédiée.`],
      delivered: ['order_delivered', 'Commande livrée', `Votre commande ${order.orderNumber} a été livrée.`],
      cancelled: ['order_cancelled', 'Commande annulée', `Votre commande ${order.orderNumber} a été annulée.`],
    };
    if (NOTIF_BY_STATUS[status]) {
      const [type, title, message] = NOTIF_BY_STATUS[status];
      await notify(order.user, type, title, message, `/tracking/${order._id}`);
    }

    res.json({ success: true, message: `Statut mis à jour : ${status}`, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Annuler une commande (client) — uniquement si pas encore expédiée
const cancelOrder = async (req, res, next) => {
  try {
    const order = await findOrder(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Commande non trouvée' });
    }
    if (!['pending', 'confirmed', 'processing'].includes(order.status)) {
      return res.status(400).json({ success: false, error: 'Cette commande ne peut plus être annulée' });
    }

    order.status = 'cancelled';
    order.cancelledAt = new Date();
    order.cancelReason = req.body.reason || 'Annulée par le client';
    order.statusHistory.push({ status: 'cancelled', date: new Date(), note: order.cancelReason });
    await order.save();

    await rollbackStock(
      order.items.map((i) => ({ productId: i.product, size: i.size, color: i.color, quantity: i.quantity }))
    );

    res.json({ success: true, message: 'Commande annulée', order });
  } catch (error) {
    next(error);
  }
};

// @desc    Demander un retour / remboursement
const requestReturn = async (req, res, next) => {
  try {
    const order = await findOrder(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Commande non trouvée' });
    }
    if (order.status !== 'delivered') {
      return res.status(400).json({ success: false, error: 'Seules les commandes livrées peuvent faire l\'objet d\'un retour' });
    }

    order.return = {
      status: 'requested',
      reason: req.body.reason,
      items: req.body.items || [],
      requestedAt: new Date(),
      updatedAt: new Date(),
    };
    await order.save();

    res.json({ success: true, message: 'Demande de retour envoyée', order });
  } catch (error) {
    next(error);
  }
};

// @desc    Mettre à jour le statut d'un retour (admin)
const updateReturnStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['requested', 'accepted', 'in_transit', 'received', 'refunded', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: 'Statut de retour invalide' });
    }

    const order = await findOrder(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Commande non trouvée' });
    }

    order.return.status = status;
    order.return.updatedAt = new Date();
    if (status === 'refunded') {
      order.paymentStatus = 'refunded';
    }
    await order.save();

    const RETURN_LABELS = { accepted: 'acceptée', in_transit: 'en transit', received: 'reçue', refunded: 'remboursée', rejected: 'refusée' };
    if (RETURN_LABELS[status]) {
      await notify(order.user, 'return_update', 'Mise à jour de votre retour', `Votre demande de retour pour la commande ${order.orderNumber} est ${RETURN_LABELS[status]}.`, `/tracking/${order._id}`);
    }

    res.json({ success: true, message: `Statut du retour mis à jour : ${status}`, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Statistiques des commandes (admin)
const getOrderStats = async (req, res, next) => {
  try {
    const orders = await Order.find();
    const stats = {
      totalOrders: orders.length,
      pendingOrders: orders.filter((o) => o.status === 'pending').length,
      processingOrders: orders.filter((o) => o.status === 'processing').length,
      deliveredOrders: orders.filter((o) => o.status === 'delivered').length,
      cancelledOrders: orders.filter((o) => o.status === 'cancelled').length,
      totalRevenue: orders.reduce((sum, o) => sum + (o.total || 0), 0),
      averageOrderValue: orders.length > 0 ? orders.reduce((sum, o) => sum + (o.total || 0), 0) / orders.length : 0,
      recentOrders: orders
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5)
        .map((o) => ({ id: o._id, orderNumber: o.orderNumber, total: o.total, status: o.status, date: o.createdAt })),
    };

    res.json({ success: true, stats });
  } catch (error) {
    next(error);
  }
};

// @desc    Rechercher des commandes (admin)
const searchOrders = async (req, res, next) => {
  try {
    const { q, status, startDate, endDate } = req.query;
    const filter = {};

    if (q) {
      const regex = new RegExp(q, 'i');
      filter.$or = [{ orderNumber: regex }, { 'shippingAddress.fullName': regex }, { 'shippingAddress.phone': regex }, { 'shippingAddress.email': regex }];
    }
    if (status && status !== 'all') filter.status = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const orders = await Order.find(filter).sort('-createdAt');
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Commandes ayant une demande de retour (file d'attente admin)
const getReturns = async (req, res, next) => {
  try {
    const filter = { 'return.status': { $exists: true, $nin: [null, 'none'] } };
    if (req.query.status && req.query.status !== 'all') filter['return.status'] = req.query.status;
    const orders = await Order.find(filter).sort('-return.requestedAt');
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getMyOrders,
  getOrderById,
  getReturns,
  updateOrderStatus,
  cancelOrder,
  requestReturn,
  updateReturnStatus,
  getOrderStats,
  searchOrders,
  checkStock,
};
