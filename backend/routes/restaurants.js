const express = require('express');
const router = express.Router();
const { 
  getRestaurants, 
  getRestaurantById, 
  createRestaurant, 
  updateRestaurant, 
  deleteRestaurant 
} = require('../controllers/restaurantController');
const { auth, admin } = require('../middleware/auth');

// GET /api/restaurants       - Public
// GET /api/restaurants/:id   - Public
// POST /api/restaurants      - Admin only
// PUT /api/restaurants/:id   - Admin only
// DELETE /api/restaurants/:id - Admin only

router.get('/', getRestaurants);
router.get('/:id', getRestaurantById);
router.post('/', auth, admin, createRestaurant);
router.put('/:id', auth, admin, updateRestaurant);
router.delete('/:id', auth, admin, deleteRestaurant);

module.exports = router;
