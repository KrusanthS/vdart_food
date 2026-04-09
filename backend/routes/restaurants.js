const express = require('express');
const router = express.Router();
const { 
  getRestaurants, 
  getRestaurantById, 
  createRestaurant, 
  updateRestaurant, 
  deleteRestaurant,
  getCuisines
} = require('../controllers/restaurantController');
const { auth, admin } = require('../middleware/auth');

// Public routes
router.get('/cuisines', getCuisines);
router.get('/', getRestaurants);
router.get('/:id', getRestaurantById);

// Admin only routes
router.post('/', auth, admin, createRestaurant);
router.put('/:id', auth, admin, updateRestaurant);
router.delete('/:id', auth, admin, deleteRestaurant);

module.exports = router;
