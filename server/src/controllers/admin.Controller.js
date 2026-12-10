const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Transaction = require('../models/Transaction');
const AppError = require('../utils/AppError');
const { productView } = require('./product.Controller');

async function stats(req, res) {
  const [users, pending, paid, cancelled, revenueResult, transactions] = await Promise.all([
    User.countDocuments(),
    Order.countDocuments({ status: 'pending' }),
    Order.countDocuments({ status: 'paid' }),
    Order.countDocuments({ status: 'cancelled' }),
    Order.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]),
    Transaction.countDocuments()
  ]);
  return res.json({
    users,
    orders: { pending, paid, cancelled },
    revenue: revenueResult[0] ? revenueResult[0].total : 0,
    transactions
  });
}

async function listUsers(req, res) {
  const users = await User.find()
    .select('fullName username phone role balance createdAt')
    .sort({ createdAt: -1 });
  return res.json({
    users: users.map((user) => ({
      id: user._id.toString(),
      fullName: user.fullName,
      username: user.username,
      phone: user.phone,
      role: user.role,
      balance: user.balance,
      createdAt: user.createdAt
    }))
  });
}

async function listOrders(req, res) {
  const filter = {};
  if (req.query.status !== undefined) {
    if (!['pending', 'paid', 'cancelled'].includes(req.query.status)) {
      throw new AppError('status must be pending, paid, or cancelled', 400);
    }
    filter.status = req.query.status;
  }
  const orders = await Order.find(filter)
    .populate('user', 'fullName username phone')
    .sort({ createdAt: -1 });
  return res.json({
    orders: orders.map((order) => ({
      id: order._id.toString(),
      customer: order.user
        ? {
          fullName: order.user.fullName,
          username: order.user.username,
          phone: order.user.phone
        }
        : null,
      items: order.items.map((item) => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      total: order.total,
      status: order.status,
      ...(order.paidAt ? { paidAt: order.paidAt } : {}),
      createdAt: order.createdAt
    }))
  });
}

async function listTransactions(req, res) {
  const transactions = await Transaction.find()
    .populate('sender', 'username')
    .populate('receiver', 'username')
    .sort({ createdAt: -1 });
  return res.json({
    transactions: transactions.map((transaction) => ({
      reference: transaction.reference,
      type: transaction.type,
      amount: transaction.amount,
      sender: transaction.sender ? { username: transaction.sender.username } : null,
      receiver: transaction.receiver ? { username: transaction.receiver.username } : null,
      createdAt: transaction.createdAt
    }))
  });
}

async function listProducts(req, res) {
  const products = await Product.find().sort({ createdAt: -1 });
  return res.json({ products: products.map((product) => productView(product, true)) });
}

module.exports = { stats, listUsers, listOrders, listTransactions, listProducts };
