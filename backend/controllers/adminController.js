const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const { recalcProductRating } = require('./reviewController');
const { notify } = require('./notificationController');

const PERIOD_DAYS = { day: 1, week: 7, month: 30, year: 365 };

// @desc    Statistiques agrégées pour le dashboard admin
const getDashboardStats = async (req, res, next) => {
  try {
    const period = PERIOD_DAYS[req.query.period] ? req.query.period : 'month';
    const since = new Date(Date.now() - PERIOD_DAYS[period] * 24 * 60 * 60 * 1000);

    const [totalUsers, totalProducts, totalOrders, orders, periodOrders, topProducts, pendingReviews] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.find(),
      Order.find({ createdAt: { $gte: since } }).sort('createdAt'),
      Product.find({ isActive: true }).sort('-reviewsCount').limit(5).select('name reviewsCount rating price'),
      Review.countDocuments({ status: 'pending' }),
    ]);

    const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
    const periodRevenue = periodOrders.reduce((sum, o) => sum + (o.total || 0), 0);

    // Ventes groupées par jour sur la période sélectionnée
    const salesByDay = {};
    periodOrders.forEach((o) => {
      const day = o.createdAt.toISOString().slice(0, 10);
      if (!salesByDay[day]) salesByDay[day] = { date: day, orders: 0, revenue: 0 };
      salesByDay[day].orders += 1;
      salesByDay[day].revenue += o.total || 0;
    });

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue,
        pendingReviews,
        period,
        periodOrders: periodOrders.length,
        periodRevenue,
        ordersByStatus: {
          pending: orders.filter((o) => o.status === 'pending').length,
          confirmed: orders.filter((o) => o.status === 'confirmed').length,
          processing: orders.filter((o) => o.status === 'processing').length,
          shipped: orders.filter((o) => o.status === 'shipped').length,
          delivered: orders.filter((o) => o.status === 'delivered').length,
          cancelled: orders.filter((o) => o.status === 'cancelled').length,
        },
        salesByDay: Object.values(salesByDay),
        topProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lister / rechercher les utilisateurs
const listUsers = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.q) {
      const regex = new RegExp(req.query.q, 'i');
      filter.$or = [{ firstName: regex }, { lastName: regex }, { email: regex }];
    }
    const users = await User.find(filter).select('-password').sort('-createdAt');
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

const getUserActivity = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'Utilisateur introuvable' });
    const orders = await Order.find({ user: user._id }).sort('-createdAt');
    res.json({ success: true, user, orders });
  } catch (error) {
    next(error);
  }
};

const setUserBlocked = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: !!req.body.blocked }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'Utilisateur introuvable' });
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Lister les avis par statut (modération)
const listReviews = async (req, res, next) => {
  try {
    const status = req.query.status || 'pending';
    const reviews = await Review.find({ status })
      .populate('user', 'firstName lastName')
      .populate('product', 'name')
      .sort('-createdAt');
    res.json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    next(error);
  }
};

// @desc    Approuver / rejeter un avis
const moderateReview = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Statut invalide' });
    }
    const review = await Review.findByIdAndUpdate(req.params.id, { status }, { new: true }).populate('product', 'name');
    if (!review) return res.status(404).json({ success: false, message: 'Avis introuvable' });

    await recalcProductRating(review.product._id);

    if (status === 'approved') {
      await notify(review.user, 'review_approved', 'Avis publié', `Votre avis sur "${review.product.name}" a été approuvé et publié.`, `/product/${review.product._id}`);
    } else if (status === 'rejected') {
      await notify(review.user, 'review_rejected', 'Avis rejeté', `Votre avis sur "${review.product.name}" n'a pas été publié.`, `/product/${review.product._id}`);
    }

    res.json({ success: true, review });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats, listUsers, getUserActivity, setUserBlocked, listReviews, moderateReview };
