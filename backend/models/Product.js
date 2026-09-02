const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom du produit est requis'],
    trim: true,
  },
  slug: {
    type: String,
    unique: true,
    sparse: true,
  },
  description: {
    type: String,
    required: [true, 'La description est requise'],
  },
  shortDescription: {
    type: String,
    maxlength: 200,
  },
  price: {
    type: Number,
    required: [true, 'Le prix est requis'],
    min: 0,
  },
  compareAtPrice: {
    type: Number,
    min: 0,
  },
  // Flash sale : si renseignée, la réduction (compareAtPrice > price) n'est considérée
  // active que jusqu'à cette date — passé ce délai, le produit sort de /api/products?onSale=true.
  saleEndsAt: {
    type: Date,
  },
  category: {
    type: String,
    required: [true, 'La catégorie est requise'],
    enum: ['Musculation', 'Football', 'Basketball', 'Natation', 'Running', 'Cyclisme', 'Accessoires', 'Vêtements'],
  },
  subcategory: {
    type: String,
    required: [true, 'La sous-catégorie est requise'],
  },
  brand: {
    type: String,
    default: 'SportZone',
  },
  sku: {
    type: String,
    uppercase: true,
  },
  stock: {
    type: Number,
    required: [true, 'Le stock est requis'],
    min: 0,
    default: 0,
  },
  images: [
    {
      url: String,
      alt: String,
      publicId: String,
    },
  ],
  sizes: [String],
  colors: [String],
  variants: [
    {
      size: String,
      color: String,
      stock: { type: Number, default: 0, min: 0 },
      sku: String,
    },
  ],
  // Architecture Click & Collect : stock par point de vente, affiché uniquement
  // lorsque de vraies données de disponibilité en magasin existent (voir storeController).
  storeStock: [
    {
      store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store' },
      stock: { type: Number, default: 0, min: 0 },
    },
  ],
  features: [String],
  specifications: {
    type: Map,
    of: String,
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 4.5,
  },
  reviewsCount: {
    type: Number,
    default: 0,
  },
  badges: [String],
  isFeatured: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Middleware pour générer slug et SKU
productSchema.pre('save', function (next) {
  // Générer un slug si vide
  if (!this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^\w\s]/gi, '')
      .replace(/\s+/g, '-');
  }
  
  // Générer un SKU si vide
  if (!this.sku) {
    const random = Math.random().toString(36).substr(2, 6).toUpperCase();
    this.sku = `MG${Date.now().toString().slice(-4)}${random}`;
  }
  
  this.updatedAt = Date.now();
  next();
});

// Index pour les recherches
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1, subcategory: 1 });
productSchema.index({ price: 1 });
productSchema.index({ rating: -1 });

// Méthode pour vérifier la disponibilité
productSchema.methods.isAvailable = function() {
  return this.totalStock() > 0 && this.isActive;
};

// Stock total : somme des variantes si le produit en a, sinon le champ stock global
productSchema.methods.totalStock = function() {
  if (this.variants && this.variants.length > 0) {
    return this.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
  }
  return this.stock || 0;
};

// Stock disponible pour une combinaison taille/couleur donnée
productSchema.methods.stockFor = function(size, color) {
  if (!this.variants || this.variants.length === 0) return this.stock || 0;
  const variant = this.variants.find(
    v => (v.size || null) === (size || null) && (v.color || null) === (color || null)
  );
  return variant ? variant.stock : 0;
};

module.exports = mongoose.model('Product', productSchema);