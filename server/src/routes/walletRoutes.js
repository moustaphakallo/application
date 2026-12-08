const express = require('express');
const auth = require('../middleware/auth');
const {
  getWallet,
  fund,
  transfer,
  listTransactions,
  getTransaction
} = require('../controllers/walletController');

const router = express.Router();
router.use(auth);
router.get('/', getWallet);
router.post('/fund', fund);
router.post('/transfer', transfer);
router.get('/transactions', listTransactions);
router.get('/transactions/:reference', getTransaction);

module.exports = router;
