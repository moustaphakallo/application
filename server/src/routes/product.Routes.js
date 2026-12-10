const express = require('express');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  hideProduct
} = require('../controllers/product.Controller');

const router = express.Router();
router.get('/', listProducts);
router.get('/:id', getProduct);
router.post('/', auth, requireAdmin, createProduct);
router.patch('/:id', auth, requireAdmin, updateProduct);
router.delete('/:id', auth, requireAdmin, hideProduct);

module.exports = router;
