const express = require('express');
const router = express.Router();
const { optionalAuth, protect, admin } = require('../middlewares/auth');
const { orderCreationLimiter } = require('../middlewares/rateLimit');
const { createOrderRules } = require('../middlewares/validators');
const {
  createOrder,
  getAllOrders,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  requestReturn,
  updateReturnStatus,
  getOrderStats,
  searchOrders,
  getReturns,
  checkStock,
} = require('../controllers/orderController');

router.post('/check-stock', checkStock);
router.post('/', orderCreationLimiter, createOrderRules, optionalAuth, createOrder);

router.get('/', protect, admin, getAllOrders);
router.get('/stats', protect, admin, getOrderStats);
router.get('/search', protect, admin, searchOrders);
router.get('/returns', protect, admin, getReturns);
router.get('/my-orders', optionalAuth, getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/status', protect, admin, updateOrderStatus);
router.put('/:id/cancel', optionalAuth, cancelOrder);
router.post('/:id/return', optionalAuth, requestReturn);
router.put('/:id/return', protect, admin, updateReturnStatus);

module.exports = router;
