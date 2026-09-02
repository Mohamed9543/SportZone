const express = require('express');
const router = express.Router();
const upload = require('../middlewares/upload');
const { protect, admin, optionalAuth } = require('../middlewares/auth');
const {
  getProducts,
  getProductById,
  getProductBySlug,
  getRelatedProducts,
  getRecommendations,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  getProductsByCategory,
} = require('../controllers/productController');
const { getProductReviews, createReview } = require('../controllers/reviewController');
const { createProductRules } = require('../middlewares/validators');
const { publicCache } = require('../middlewares/cacheControl');

router.get('/', publicCache(30), getProducts);
router.get('/featured', publicCache(60), getFeaturedProducts);
router.get('/recommendations', optionalAuth, getRecommendations);
router.get('/category/:category', publicCache(30), getProductsByCategory);
router.get('/slug/:slug', publicCache(60), getProductBySlug);
router.get('/:id', publicCache(30), getProductById);
router.get('/:id/related', publicCache(60), getRelatedProducts);
router.get('/:productId/reviews', getProductReviews);
router.post('/:productId/reviews', protect, upload.array('images', 4), createReview);

router.post('/', protect, admin, upload.array('productImages', 5), createProductRules, createProduct);
router.put('/:id', protect, admin, upload.array('productImages', 5), updateProduct);
router.delete('/:id', protect, admin, deleteProduct);

module.exports = router;
