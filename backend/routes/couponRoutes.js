const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middlewares/auth');
const { couponValidateRules } = require('../middlewares/validators');
const { validateCoupon, listCoupons, createCoupon, deleteCoupon } = require('../controllers/couponController');

router.post('/validate', couponValidateRules, validateCoupon);

// Gestion des codes promo : réservée aux administrateurs.
router.get('/', protect, admin, listCoupons);
router.post('/', protect, admin, createCoupon);
router.delete('/:id', protect, admin, deleteCoupon);

module.exports = router;
