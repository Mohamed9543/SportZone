const Product = require('../models/Product');
const Review = require('../models/Review');
const Order = require('../models/Order');
const User = require('../models/User');

const withAbsoluteImages = (req, product) => {
  const base = `${req.protocol}://${req.get('host')}`;
  const obj = product.toObject ? product.toObject() : product;
  const absolutize = (url) => (url && url.startsWith('/') ? `${base}${url}` : url);
  return {
    ...obj,
    image: obj.images && obj.images.length > 0 ? absolutize(obj.images[0].url) : null,
    images: (obj.images || []).map((img) => ({ ...img, url: absolutize(img.url) })),
    stock: product.totalStock ? product.totalStock() : obj.stock,
  };
};

const SORT_MAP = {
  'price-asc': 'price',
  'price-desc': '-price',
  newest: '-createdAt',
  bestselling: '-reviewsCount',
  rating: '-rating',
};

// @desc    Récupérer tous les produits (recherche, filtres, tri, pagination)
const getProducts = async (req, res, next) => {
  try {
    const queryObj = {};

    if (req.query.search) {
      queryObj.$text = { $search: req.query.search };
    }
    if (req.query.category) queryObj.category = req.query.category;
    if (req.query.subcategory) queryObj.subcategory = req.query.subcategory;
    if (req.query.brand) queryObj.brand = req.query.brand;

    if (req.query.minPrice || req.query.maxPrice) {
      queryObj.price = {};
      if (req.query.minPrice) queryObj.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) queryObj.price.$lte = Number(req.query.maxPrice);
    }

    if (req.query.minRating) {
      queryObj.rating = { $gte: Number(req.query.minRating) };
    }

    if (req.query.size) queryObj.sizes = req.query.size;
    if (req.query.color) queryObj.colors = req.query.color;

    if (req.query.inStock === 'true') {
      queryObj.stock = { $gt: 0 };
    }

    if (req.query.onSale === 'true') {
      queryObj.$expr = { $gt: ['$compareAtPrice', '$price'] };
      // Une vente flash expirée ne doit plus apparaître comme "en promo".
      queryObj.$or = [{ saleEndsAt: null }, { saleEndsAt: { $gte: new Date() } }];
    }

    queryObj.isActive = true;

    let query = Product.find(queryObj);

    const sortKey = SORT_MAP[req.query.sort] || req.query.sort;
    query = query.sort(sortKey || '-createdAt');

    const total = await Product.countDocuments(queryObj);

    let page, limit;
    if (req.query.page || req.query.limit) {
      page = parseInt(req.query.page, 10) || 1;
      limit = parseInt(req.query.limit, 10) || 12;
      query = query.skip((page - 1) * limit).limit(limit);
    }

    const products = await query;
    const decorated = products.map((p) => withAbsoluteImages(req, p));

    res.json({
      success: true,
      count: decorated.length,
      total,
      totalPages: limit ? Math.ceil(total / limit) : 1,
      currentPage: page || 1,
      products: decorated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Récupérer un produit par ID
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, error: 'Produit non trouvé' });
    }

    const reviewStats = await Review.aggregate([
      { $match: { product: product._id, status: 'approved' } },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 },
        },
      },
    ]);
    const ratingBreakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviewStats.forEach((r) => {
      ratingBreakdown[r._id] = r.count;
    });

    res.json({
      success: true,
      product: { ...withAbsoluteImages(req, product), ratingBreakdown },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Récupérer un produit par slug
const getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug });

    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, error: 'Produit non trouvé' });
    }

    res.json({ success: true, product: withAbsoluteImages(req, product) });
  } catch (error) {
    next(error);
  }
};

// @desc    Produits similaires/recommandés (même catégorie)
const getRelatedProducts = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Produit non trouvé' });
    }

    const related = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
      isActive: true,
    })
      .sort('-rating')
      .limit(8);

    res.json({
      success: true,
      products: related.map((p) => withAbsoluteImages(req, p)),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Recommandations personnalisées ("Vous pourriez aimer")
// Sans utilisateur connecté (ou sans historique) : retombe sur les produits les mieux notés.
// Avec historique : privilégie les catégories les plus fréquentes dans les commandes et la
// wishlist de l'utilisateur, en excluant les produits déjà achetés.
const getRecommendations = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 8, 20);
    const excludeIds = new Set((req.query.exclude || '').split(',').filter(Boolean));

    let preferredCategories = [];
    let ownedProductIds = [];

    if (req.user) {
      const [orders, user] = await Promise.all([
        Order.find({ user: req.user.id }).select('items.product').limit(50),
        User.findById(req.user.id).select('wishlist').populate('wishlist', 'category'),
      ]);

      const orderedProductIds = orders.flatMap((o) => o.items.map((i) => i.product).filter(Boolean));
      ownedProductIds = orderedProductIds.map((id) => id.toString());

      const orderedProducts = await Product.find({ _id: { $in: orderedProductIds } }).select('category');
      const categoryCounts = {};
      [...orderedProducts, ...(user?.wishlist || [])].forEach((p) => {
        if (p.category) categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
      });
      preferredCategories = Object.entries(categoryCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([cat]) => cat)
        .slice(0, 3);
    }

    ownedProductIds.forEach((id) => excludeIds.add(id));

    const baseFilter = { isActive: true, _id: { $nin: Array.from(excludeIds) } };

    let products = [];
    if (preferredCategories.length > 0) {
      products = await Product.find({ ...baseFilter, category: { $in: preferredCategories } })
        .sort('-rating')
        .limit(limit);
    }

    // Complète avec des produits populaires génériques si pas assez de résultats personnalisés.
    if (products.length < limit) {
      const alreadyPicked = products.map((p) => p._id.toString());
      const fillers = await Product.find({
        ...baseFilter,
        _id: { $nin: [...Array.from(excludeIds), ...alreadyPicked] },
      })
        .sort('-rating -reviewsCount')
        .limit(limit - products.length);
      products = [...products, ...fillers];
    }

    res.json({
      success: true,
      personalized: preferredCategories.length > 0,
      products: products.map((p) => withAbsoluteImages(req, p)),
    });
  } catch (error) {
    next(error);
  }
};

const parseImages = (req) => {
  if (req.files && req.files.length > 0) {
    return req.files.map((file) => ({
      url: `/uploads/${file.filename}`,
      alt: req.body.name || 'Product image',
      publicId: file.filename,
    }));
  }
  return null;
};

const parseVariants = (body) => {
  if (!body.variants) return undefined;
  try {
    return typeof body.variants === 'string' ? JSON.parse(body.variants) : body.variants;
  } catch (e) {
    return undefined;
  }
};

// @desc    Créer un produit
const createProduct = async (req, res, next) => {
  try {
    const images = parseImages(req);
    const variants = parseVariants(req.body);

    const productData = {
      name: req.body.name,
      description: req.body.description || '',
      shortDescription: req.body.shortDescription || (req.body.description || '').substring(0, 200),
      price: parseFloat(req.body.price) || 0,
      compareAtPrice: req.body.compareAtPrice ? parseFloat(req.body.compareAtPrice) : undefined,
      saleEndsAt: req.body.saleEndsAt ? new Date(req.body.saleEndsAt) : undefined,
      category: req.body.category || 'Musculation',
      subcategory: req.body.subcategory || req.body.subCategory || 'Autre',
      brand: req.body.brand || 'SportZone',
      stock: parseInt(req.body.stock, 10) || 0,
      isFeatured: req.body.isFeatured === 'true' || req.body.isFeatured === true,
      isActive: true,
      images: images || [{ url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=600&auto=format&fit=crop', alt: req.body.name }],
      sizes: req.body.sizes ? (Array.isArray(req.body.sizes) ? req.body.sizes : String(req.body.sizes).split(',').map((s) => s.trim())) : [],
      colors: req.body.colors ? (Array.isArray(req.body.colors) ? req.body.colors : String(req.body.colors).split(',').map((s) => s.trim())) : [],
      variants: variants || [],
    };

    const product = await Product.create(productData);

    res.status(201).json({
      success: true,
      message: 'Produit créé avec succès',
      product: withAbsoluteImages(req, product),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mettre à jour un produit
const updateProduct = async (req, res, next) => {
  try {
    const update = { ...req.body };
    const images = parseImages(req);
    if (images) update.images = images;
    const variants = parseVariants(req.body);
    if (variants) update.variants = variants;

    const product = await Product.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ success: false, error: 'Produit non trouvé' });
    }

    res.json({ success: true, product: withAbsoluteImages(req, product) });
  } catch (error) {
    next(error);
  }
};

// @desc    Supprimer un produit (désactivation logique — conserve l'historique des commandes)
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });

    if (!product) {
      return res.status(404).json({ success: false, error: 'Produit non trouvé' });
    }

    res.json({ success: true, message: 'Produit supprimé avec succès', product });
  } catch (error) {
    next(error);
  }
};

// @desc    Récupérer les produits en vedette
const getFeaturedProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ isFeatured: true, isActive: true }).limit(8);

    res.json({
      success: true,
      count: products.length,
      products: products.map((p) => withAbsoluteImages(req, p)),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Récupérer les produits par catégorie
const getProductsByCategory = async (req, res, next) => {
  try {
    const products = await Product.find({ category: req.params.category, isActive: true });

    res.json({
      success: true,
      count: products.length,
      products: products.map((p) => withAbsoluteImages(req, p)),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
  withAbsoluteImages,
};
