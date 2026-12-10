const express = require('express');
const auth = require('../middleware/auth');
const {
  createOrder,
  listOrders,
  getOrder,
  payOrder,
  cancelOrder
} = require('../controllers/order.Controller');

const router = express.Router();
router.use(auth);
router.post('/', createOrder);
router.get('/', listOrders);
router.get('/:id', getOrder);
router.post('/:id/pay', payOrder);
router.post('/:id/cancel', cancelOrder);

module.exports = router;
