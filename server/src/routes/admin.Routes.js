const express = require('express');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const {
  stats,
  listUsers,
  listOrders,
  listTransactions,
  listProducts
} = require('../controllers/admin.Controller');

const router = express.Router();
router.use(auth, requireAdmin);
router.get('/stats', stats);
router.get('/users', listUsers);
router.get('/orders', listOrders);
router.get('/transactions', listTransactions);
router.get('/products', listProducts);

module.exports = router;
