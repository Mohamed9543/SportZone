const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middlewares/auth');
const { getBundles, getBundleById, listAllBundles, createBundle, updateBundle, deleteBundle } = require('../controllers/bundleController');

router.get('/', getBundles);
router.get('/all', protect, admin, listAllBundles);
router.get('/:id', getBundleById);
router.post('/', protect, admin, createBundle);
router.put('/:id', protect, admin, updateBundle);
router.delete('/:id', protect, admin, deleteBundle);

module.exports = router;
