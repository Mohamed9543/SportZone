const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const { reportReview, markHelpful } = require('../controllers/reviewController');

router.post('/:id/report', protect, reportReview);
router.post('/:id/helpful', markHelpful);

module.exports = router;
