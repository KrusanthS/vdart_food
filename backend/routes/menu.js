const express = require('express');
const router = express.Router();
const { getMenuByRestaurant, createMenuItem, updateMenuItem, deleteMenuItem } = require('../controllers/menuController');
const { auth, admin } = require('../middleware/auth');

// GET /api/menu/:restaurantId   - Public
// POST /api/menu                - Admin/Restaurant Owner
// PUT /api/menu/:id             - Admin/Restaurant Owner
// DELETE /api/menu/:id          - Admin

router.get('/:restaurantId', getMenuByRestaurant);
router.post('/', auth, admin, createMenuItem);
router.put('/:id', auth, admin, updateMenuItem);
router.delete('/:id', auth, admin, deleteMenuItem);

module.exports = router;
