const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middlewares/auth');
const { getStores, getStoreById, listAllStores, createStore, updateStore, deleteStore } = require('../controllers/storeController');

router.get('/', getStores);
router.get('/all', protect, admin, listAllStores);
router.get('/:id', getStoreById);
router.post('/', protect, admin, createStore);
router.put('/:id', protect, admin, updateStore);
router.delete('/:id', protect, admin, deleteStore);

module.exports = router;
