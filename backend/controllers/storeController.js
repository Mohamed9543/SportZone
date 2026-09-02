const Store = require('../models/Store');

// @desc    Liste des magasins actifs (public — sélection au checkout / page magasins)
const getStores = async (req, res, next) => {
  try {
    const stores = await Store.find({ isActive: true }).sort('name');
    res.json({ success: true, count: stores.length, stores });
  } catch (error) {
    next(error);
  }
};

const getStoreById = async (req, res, next) => {
  try {
    const store = await Store.findById(req.params.id);
    if (!store) return res.status(404).json({ success: false, message: 'Magasin introuvable' });
    res.json({ success: true, store });
  } catch (error) {
    next(error);
  }
};

// ---------- Admin ----------

const listAllStores = async (req, res, next) => {
  try {
    const stores = await Store.find().sort('name');
    res.json({ success: true, count: stores.length, stores });
  } catch (error) {
    next(error);
  }
};

const createStore = async (req, res, next) => {
  try {
    const store = await Store.create(req.body);
    res.status(201).json({ success: true, store });
  } catch (error) {
    next(error);
  }
};

const updateStore = async (req, res, next) => {
  try {
    const store = await Store.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!store) return res.status(404).json({ success: false, message: 'Magasin introuvable' });
    res.json({ success: true, store });
  } catch (error) {
    next(error);
  }
};

const deleteStore = async (req, res, next) => {
  try {
    const store = await Store.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!store) return res.status(404).json({ success: false, message: 'Magasin introuvable' });
    res.json({ success: true, message: 'Magasin désactivé' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStores, getStoreById, listAllStores, createStore, updateStore, deleteStore };
