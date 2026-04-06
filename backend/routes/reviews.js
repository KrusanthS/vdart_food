const express = require('express');
const router = express.Router();
const { createReview, getReviewsByRestaurant } = require('../controllers/reviewController');
const { auth } = require('../middleware/auth');

// POST /api/reviews                         - Authenticated users
// GET  /api/reviews/:restaurantId           - Public

router.post('/', auth, createReview);
router.get('/:restaurantId', getReviewsByRestaurant);

module.exports = router;
