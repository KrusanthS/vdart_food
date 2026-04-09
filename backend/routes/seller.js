const express = require('express');
const router = express.Router();
const {
  sellerLogin,
  getSellerProfile,
  getSellerRestaurant,
  updateSellerRestaurant,
  getSellerMenu,
  addSellerMenuItem,
  updateSellerMenuItem,
  deleteSellerMenuItem,
  getSellerOrders,
  updateSellerOrderStatus,
  getSellerStats,
  sellerRegister
} = require('../controllers/sellerController');
const { auth, seller } = require('../middleware/auth');

// Public: Seller login and register
router.post('/login', sellerLogin);
router.post('/register', sellerRegister);

// Protected: Seller routes (requires auth + seller role)
router.get('/profile', auth, seller, getSellerProfile);
router.get('/restaurant', auth, seller, getSellerRestaurant);
router.put('/restaurant', auth, seller, updateSellerRestaurant);
router.get('/menu', auth, seller, getSellerMenu);
router.post('/menu', auth, seller, addSellerMenuItem);
router.put('/menu/:id', auth, seller, updateSellerMenuItem);
router.delete('/menu/:id', auth, seller, deleteSellerMenuItem);
router.get('/orders', auth, seller, getSellerOrders);
router.put('/orders/:id', auth, seller, updateSellerOrderStatus);
router.get('/stats', auth, seller, getSellerStats);

module.exports = router;
