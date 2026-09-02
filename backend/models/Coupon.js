const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['percent', 'fixed'],
    required: true,
  },
  value: {
    type: Number,
    required: true,
    min: 0,
  },
  minOrderAmount: {
    type: Number,
    default: 0,
  },
  maxUses: Number,
  usedCount: {
    type: Number,
    default: 0,
  },
  expiresAt: Date,
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

couponSchema.methods.isValidFor = function (subtotal) {
  if (!this.isActive) return { valid: false, message: 'Ce code promo n\'est plus actif' };
  if (this.expiresAt && this.expiresAt < new Date()) return { valid: false, message: 'Ce code promo a expiré' };
  if (this.maxUses && this.usedCount >= this.maxUses) return { valid: false, message: 'Ce code promo a atteint sa limite d\'utilisation' };
  if (subtotal < this.minOrderAmount) {
    return { valid: false, message: `Montant minimum requis : ${this.minOrderAmount} DT` };
  }
  return { valid: true };
};

couponSchema.methods.computeDiscount = function (subtotal) {
  if (this.type === 'percent') return Math.round((subtotal * this.value) / 100 * 100) / 100;
  return Math.min(this.value, subtotal);
};

module.exports = mongoose.model('Coupon', couponSchema);
