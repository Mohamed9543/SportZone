const mongoose = require('mongoose');

// Pack sportif : plusieurs produits vendus ensemble à un prix réduit par rapport
// à la somme de leurs prix individuels.
const bundleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom du pack est requis'],
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  image: String,
  products: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      quantity: { type: Number, default: 1, min: 1 },
    },
  ],
  price: {
    type: Number,
    required: [true, 'Le prix du pack est requis'],
    min: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Bundle', bundleSchema);
