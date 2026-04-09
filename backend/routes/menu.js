const express = require('express');
const router = express.Router();
const { getMenuByRestaurant, createMenuItem, updateMenuItem, deleteMenuItem } = require('../controllers/menuController');
const { auth, admin, sellerOrAdmin } = require('../middleware/auth');

// GET /api/menu/:restaurantId   - Public
// POST /api/menu                - Admin or Seller
// PUT /api/menu/:id             - Admin or Seller
// DELETE /api/menu/:id          - Admin or Seller

router.get('/:restaurantId', getMenuByRestaurant);
router.post('/', auth, sellerOrAdmin, createMenuItem);
router.put('/:id', auth, sellerOrAdmin, updateMenuItem);
router.delete('/:id', auth, sellerOrAdmin, deleteMenuItem);

module.exports = router;
