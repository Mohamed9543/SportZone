const Coupon = require('../models/Coupon');

// @desc    Valider un code promo pour un sous-total donné
const validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Code promo requis' });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Code promo introuvable' });
    }

    const validity = coupon.isValidFor(subtotal || 0);
    if (!validity.valid) {
      return res.status(400).json({ success: false, message: validity.message });
    }

    const discountAmount = coupon.computeDiscount(subtotal || 0);

    res.json({
      success: true,
      coupon: { code: coupon.code, type: coupon.type, value: coupon.value },
      discountAmount,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- Admin ----------

const listCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort('-createdAt');
    res.json({ success: true, coupons });
  } catch (error) {
    next(error);
  }
};

const createCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, coupon });
  } catch (error) {
    next(error);
  }
};

const deleteCoupon = async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Code promo supprimé' });
  } catch (error) {
    next(error);
  }
};

module.exports = { validateCoupon, listCoupons, createCoupon, deleteCoupon };
