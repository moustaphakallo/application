const CURRENCY = 'NGN';

const LIMITS = Object.freeze({
  funding: { min: 100, max: 100000 },
  transfer: { min: 100, max: 500000 },
  transactionPageSize: 20,
  maxTransactionPageSize: 50
});

module.exports = { CURRENCY, LIMITS };
