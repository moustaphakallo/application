const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const AppError = require('../utils/AppError');
const parseIdentifier = require('../utils/parseIdentifier');
const generateReference = require('../utils/generateReference');
const { CURRENCY, LIMITS } = require('../constants');

function validatePin(pin) {
  if (typeof pin !== 'string' || !/^[0-9]{4}$/.test(pin)) {
    throw new AppError('pin must be exactly 4 digits', 400);
  }
}

function transactionView(transaction, userId) {
  const senderId = transaction.sender && transaction.sender._id
    ? transaction.sender._id.toString()
    : transaction.sender && transaction.sender.toString();
  const isDebit = senderId === userId.toString();
  const other = isDebit ? transaction.receiver : transaction.sender;
  const counterparty = other && other.username
    ? { username: other.username, fullName: other.fullName }
    : null;
  const result = {
    reference: transaction.reference,
    type: transaction.type,
    direction: isDebit ? 'debit' : 'credit',
    amount: transaction.amount,
    note: transaction.note || undefined,
    counterparty,
    createdAt: transaction.createdAt
  };
  if (transaction.type === 'purchase' && transaction.order) {
    result.order = transaction.order._id
      ? transaction.order._id.toString()
      : transaction.order.toString();
  }
  return result;
}

function validateAmount(amount, range, message) {
  if (!Number.isInteger(amount) || amount < range.min || amount > range.max) {
    throw new AppError(message, 400);
  }
}

async function getWallet(req, res) {
  return res.json({ balance: req.user.balance, currency: CURRENCY });
}

async function fund(req, res) {
  const amount = (req.body || {}).amount;
  validateAmount(amount, LIMITS.funding, 'Amount must be a whole number between 100 and 100,000');

  const session = await mongoose.startSession();
  let result;
  try {
    await session.withTransaction(async () => {
      const user = await User.findByIdAndUpdate(
        req.user._id,
        { $inc: { balance: amount } },
        { new: true, session }
      );
      if (!user) {
        throw new AppError('Please log in again', 401);
      }
      const [transaction] = await Transaction.create([{
        reference: generateReference(),
        type: 'funding',
        sender: null,
        receiver: user._id,
        amount
      }], { session });
      result = { balance: user.balance, transaction };
    });
  } finally {
    await session.endSession();
  }
  return res.json({
    balance: result.balance,
    transaction: {
      reference: result.transaction.reference,
      type: result.transaction.type,
      amount: result.transaction.amount,
      createdAt: result.transaction.createdAt
    }
  });
}

async function transfer(req, res) {
  const body = req.body || {};
  const recipientIdentifier = typeof body.recipient === 'string' ? body.recipient.trim() : '';
  const amount = body.amount;
  if (body.note !== undefined && typeof body.note !== 'string') {
    throw new AppError('note must be a string', 400);
  }
  const note = typeof body.note === 'string' ? body.note.trim() : '';
  if (!recipientIdentifier) {
    throw new AppError('Enter a phone number or username', 400);
  }
  validateAmount(amount, LIMITS.transfer, 'Amount must be a whole number between 100 and 500,000');
  if (note.length > 100) {
    throw new AppError('note must be at most 100 characters', 400);
  }
  validatePin(body.pin);

  const senderWithPin = await User.findById(req.user._id).select('+pin');
  if (!senderWithPin || !(await bcrypt.compare(body.pin, senderWithPin.pin))) {
    throw new AppError('Incorrect PIN', 400);
  }
  const recipient = await User.findOne(parseIdentifier(recipientIdentifier));
  if (!recipient) {
    throw new AppError('No user found', 404);
  }
  if (recipient._id.equals(req.user._id)) {
    throw new AppError('You cannot send money to yourself', 400);
  }

  const session = await mongoose.startSession();
  let result;
  try {
    await session.withTransaction(async () => {
      const sender = await User.findOneAndUpdate(
        { _id: req.user._id, balance: { $gte: amount } },
        { $inc: { balance: -amount } },
        { new: true, session }
      );
      if (!sender) {
        throw new AppError('Insufficient balance', 400);
      }
      const credited = await User.updateOne(
        { _id: recipient._id },
        { $inc: { balance: amount } },
        { session }
      );
      if (!credited.matchedCount) {
        throw new AppError('No user found', 404);
      }
      const [transaction] = await Transaction.create([{
        reference: generateReference(),
        type: 'transfer',
        sender: sender._id,
        receiver: recipient._id,
        amount,
        ...(note ? { note } : {})
      }], { session });
      result = { balance: sender.balance, transaction };
    });
  } finally {
    await session.endSession();
  }

  return res.status(201).json({
    balance: result.balance,
    transaction: {
      reference: result.transaction.reference,
      type: result.transaction.type,
      amount: result.transaction.amount,
      ...(result.transaction.note ? { note: result.transaction.note } : {}),
      receiver: { username: recipient.username, fullName: recipient.fullName },
      createdAt: result.transaction.createdAt
    }
  });
}

async function listTransactions(req, res) {
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  const limit = req.query.limit === undefined ? LIMITS.transactionPageSize : Number(req.query.limit);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) ||
      limit < 1 || limit > LIMITS.maxTransactionPageSize) {
    throw new AppError('page must be positive and limit must be between 1 and 50', 400);
  }
  const filter = { $or: [{ sender: req.user._id }, { receiver: req.user._id }] };
  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('sender receiver', 'username fullName'),
    Transaction.countDocuments(filter)
  ]);
  return res.json({
    transactions: transactions.map((transaction) => transactionView(transaction, req.user._id)),
    page,
    totalPages: Math.ceil(total / limit)
  });
}

async function getTransaction(req, res) {
  const transaction = await Transaction.findOne({
    reference: req.params.reference,
    $or: [{ sender: req.user._id }, { receiver: req.user._id }]
  }).populate('sender receiver', 'username fullName');
  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }
  return res.json({ transaction: transactionView(transaction, req.user._id) });
}

module.exports = {
  getWallet,
  fund,
  transfer,
  listTransactions,
  getTransaction,
  transactionView
};
