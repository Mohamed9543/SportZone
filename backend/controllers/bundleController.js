const Bundle = require('../models/Bundle');

const withComputedTotal = (bundle) => {
  const obj = bundle.toObject ? bundle.toObject() : bundle;
  const originalTotal = (obj.products || []).reduce((sum, item) => {
    const price = item.product?.price || 0;
    return sum + price * item.quantity;
  }, 0);
  return { ...obj, originalTotal, savings: Math.max(0, originalTotal - obj.price) };
};

// @desc    Liste des packs actifs (public)
const getBundles = async (req, res, next) => {
  try {
    const bundles = await Bundle.find({ isActive: true })
      .populate('products.product', 'name price images stock isActive')
      .sort('-createdAt');
    res.json({ success: true, count: bundles.length, bundles: bundles.map(withComputedTotal) });
  } catch (error) {
    next(error);
  }
};

const getBundleById = async (req, res, next) => {
  try {
    const bundle = await Bundle.findById(req.params.id).populate('products.product', 'name price images stock isActive');
    if (!bundle || !bundle.isActive) return res.status(404).json({ success: false, message: 'Pack introuvable' });
    res.json({ success: true, bundle: withComputedTotal(bundle) });
  } catch (error) {
    next(error);
  }
};

// ---------- Admin ----------

const listAllBundles = async (req, res, next) => {
  try {
    const bundles = await Bundle.find().populate('products.product', 'name price images').sort('-createdAt');
    res.json({ success: true, count: bundles.length, bundles: bundles.map(withComputedTotal) });
  } catch (error) {
    next(error);
  }
};

const createBundle = async (req, res, next) => {
  try {
    const bundle = await Bundle.create(req.body);
    res.status(201).json({ success: true, bundle });
  } catch (error) {
    next(error);
  }
};

const updateBundle = async (req, res, next) => {
  try {
    const bundle = await Bundle.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!bundle) return res.status(404).json({ success: false, message: 'Pack introuvable' });
    res.json({ success: true, bundle });
  } catch (error) {
    next(error);
  }
};

const deleteBundle = async (req, res, next) => {
  try {
    const bundle = await Bundle.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!bundle) return res.status(404).json({ success: false, message: 'Pack introuvable' });
    res.json({ success: true, message: 'Pack désactivé' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBundles, getBundleById, listAllBundles, createBundle, updateBundle, deleteBundle };
