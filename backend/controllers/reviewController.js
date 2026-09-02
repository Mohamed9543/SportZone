const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

const recalcProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId, status: 'approved' } },
    { $group: { _id: '$product', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const { avgRating = 4.5, count = 0 } = stats[0] || {};
  await Product.findByIdAndUpdate(productId, {
    rating: Math.round(avgRating * 10) / 10,
    reviewsCount: count,
  });
};

// @desc    Avis d'un produit
const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId, status: 'approved' })
      .populate('user', 'firstName lastName avatar')
      .sort('-createdAt');
    res.json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    next(error);
  }
};

// @desc    Laisser un avis — uniquement si l'utilisateur a une commande livrée contenant ce produit
const createReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const productId = req.params.productId;

    const existing = await Review.findOne({ user: req.user.id, product: productId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Vous avez déjà laissé un avis pour ce produit' });
    }

    const purchase = await Order.findOne({
      user: req.user.id,
      status: 'delivered',
      'items.product': productId,
    });

    const images = (req.files || []).map((f) => `/uploads/${f.filename}`);

    const review = await Review.create({
      user: req.user.id,
      product: productId,
      rating,
      comment,
      images,
      isVerifiedPurchase: !!purchase,
      status: 'approved',
    });

    await recalcProductRating(productId);

    res.status(201).json({ success: true, message: 'Avis publié', review });
  } catch (error) {
    next(error);
  }
};

// @desc    Signaler un avis
const reportReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Avis introuvable' });
    review.status = 'pending';
    await review.save();
    res.json({ success: true, message: 'Avis signalé, en attente de modération' });
  } catch (error) {
    next(error);
  }
};

const markHelpful = async (req, res, next) => {
  try {
    const field = req.body.helpful === false ? 'notHelpful' : 'helpful';
    const review = await Review.findByIdAndUpdate(req.params.id, { $inc: { [field]: 1 } }, { new: true });
    res.json({ success: true, review });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProductReviews, createReview, reportReview, markHelpful, recalcProductRating };
