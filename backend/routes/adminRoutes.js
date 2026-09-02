const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middlewares/auth');
const { getDashboardStats, listUsers, getUserActivity, setUserBlocked, listReviews, moderateReview } = require('../controllers/adminController');

router.use(protect, admin);

router.get('/stats', getDashboardStats);
router.get('/users', listUsers);
router.get('/users/:id', getUserActivity);
router.put('/users/:id/block', setUserBlocked);
router.get('/reviews', listReviews);
router.put('/reviews/:id', moderateReview);

module.exports = router;
