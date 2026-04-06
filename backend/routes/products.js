const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { auth, admin } = require('../middleware/auth');

router.get('/', productController.getProducts);
router.post('/', auth, admin, productController.createProduct);
router.delete('/:id', auth, admin, productController.deleteProduct);

module.exports = router;
