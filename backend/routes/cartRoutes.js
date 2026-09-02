const express = require('express');
const router = express.Router();
const CartController = require('../controllers/cartController');
const { protect } = require('../middlewares/auth');

router.get('/', protect, CartController.getCart);
router.post('/add', protect, CartController.addToCart);
router.put('/update/:itemId', protect, CartController.updateCartItem);
router.delete('/remove/:itemId', protect, CartController.removeFromCart);
router.delete('/clear', protect, CartController.clearCart);

module.exports = router;