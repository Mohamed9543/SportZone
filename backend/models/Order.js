const mongoose = require('mongoose');

const STATUS_VALUES = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  guestEmail: String,
  orderNumber: {
    type: String,
    unique: true,
    required: true,
  },
  items: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
      name: String,
      price: Number,
      quantity: Number,
      image: String,
      size: String,
      color: String,
    },
  ],
  shippingAddress: {
    fullName: String,
    firstName: String,
    lastName: String,
    street: String,
    address: String,
    city: String,
    zipCode: String,
    country: { type: String, default: 'Tunisie' },
    phone: String,
    email: String,
  },
  billingAddress: {
    sameAsShipping: {
      type: Boolean,
      default: true,
    },
    firstName: String,
    lastName: String,
    street: String,
    city: String,
    zipCode: String,
    country: String,
  },
  shippingMethod: {
    type: String,
    enum: ['standard', 'express', 'pickup'],
    default: 'standard',
  },
  pickupStore: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Store',
  },
  subtotal: {
    type: Number,
    required: true,
  },
  shippingCost: {
    type: Number,
    default: 0,
  },
  tax: {
    type: Number,
    default: 0,
  },
  couponCode: String,
  discountAmount: {
    type: Number,
    default: 0,
  },
  total: {
    type: Number,
    required: true,
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'cash', 'bank_transfer'],
    default: 'cash',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending',
  },
  paymentId: String,
  cardLast4: String,
  cardBrand: String,
  status: {
    type: String,
    enum: STATUS_VALUES,
    default: 'pending',
  },
  statusHistory: [
    {
      status: { type: String, enum: STATUS_VALUES },
      date: { type: Date, default: Date.now },
      note: String,
    },
  ],
  trackingNumber: String,
  carrier: String,
  estimatedDelivery: Date,
  notes: String,
  cancelledAt: Date,
  cancelReason: String,
  return: {
    status: {
      type: String,
      enum: ['none', 'requested', 'accepted', 'in_transit', 'received', 'refunded', 'rejected'],
      default: 'none',
    },
    reason: String,
    items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, quantity: Number }],
    requestedAt: Date,
    updatedAt: Date,
  },
  isPaid: { type: Boolean, default: false },
  isDelivered: { type: Boolean, default: false },
  paidAt: Date,
  deliveredAt: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

orderSchema.pre('validate', function (next) {
  if (!this.orderNumber) {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    this.orderNumber = `MG-${timestamp}-${random}`;
  }
  if (this.isNew && this.statusHistory.length === 0) {
    this.statusHistory.push({ status: this.status || 'pending', date: new Date() });
  }
  next();
});

orderSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

orderSchema.statics.STATUS_VALUES = STATUS_VALUES;

module.exports = mongoose.model('Order', orderSchema);