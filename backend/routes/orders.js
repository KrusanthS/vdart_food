const express = require('express');
const router = express.Router();
const { createOrder, getOrdersByUser, getAllOrders, updateOrderStatus } = require('../controllers/orderController');
const { auth, admin } = require('../middleware/auth');

// POST /api/orders              - Authenticated users
// GET /api/orders/user/:userId  - Own orders
// GET /api/orders/all           - Admin only
// PUT /api/orders/:id           - Admin/Delivery

router.post('/', auth, createOrder);
router.get('/all', auth, admin, getAllOrders);
router.get('/user/:userId', auth, getOrdersByUser);
router.put('/:id', auth, updateOrderStatus);

module.exports = router;
