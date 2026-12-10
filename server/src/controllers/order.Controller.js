const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Transaction = require('../models/Transaction');
const AppError = require('../utils/AppError');
const generateReference = require('../utils/generateReference');

function validatePin(pin) {
  if (typeof pin !== 'string' || !/^[0-9]{4}$/.test(pin)) {
    throw new AppError('pin must be exactly 4 digits', 400);
  }
}

function orderView(order) {
  return {
    id: order._id.toString(),
    items: order.items.map((item) => ({
      product: item.product.toString(),
      name: item.name,
      price: item.price,
      quantity: item.quantity
    })),
    total: order.total,
    status: order.status,
    ...(order.paidAt ? { paidAt: order.paidAt } : {}),
    createdAt: order.createdAt
  };
}

async function createOrder(req, res) {
  const items = (req.body || {}).items;
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError('Your cart is empty', 400);
  }

  const quantities = new Map();
  for (const item of items) {
    if (!item || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10) {
      throw new AppError('Quantity must be between 1 and 10', 400);
    }
    if (!mongoose.isValidObjectId(item.productId)) {
      throw new AppError('Product not found', 404);
    }
    const id = new mongoose.Types.ObjectId(item.productId).toString();
    const quantity = (quantities.get(id) || 0) + item.quantity;
    if (quantity > 10) {
      throw new AppError('Quantity must be between 1 and 10', 400);
    }
    quantities.set(id, quantity);
  }

  const products = await Product.find({
    _id: { $in: Array.from(quantities.keys()) },
    isActive: true
  });
  if (products.length !== quantities.size) {
    throw new AppError('Product not found', 404);
  }

  const orderItems = products.map((product) => {
    const quantity = quantities.get(product._id.toString());
    if (product.stock < quantity) {
      throw new AppError(`Only ${product.stock} left of ${product.name}`, 400);
    }
    return {
      product: product._id,
      name: product.name,
      price: product.price,
      quantity
    };
  });
  const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    total,
    status: 'pending'
  });
  return res.status(201).json({ order: orderView(order) });
}

async function listOrders(req, res) {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  return res.json({ orders: orders.map(orderView) });
}

async function getOrder(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Order not found', 404);
  }
  const filter = { _id: req.params.id };
  if (req.user.role !== 'admin') {
    filter.user = req.user._id;
  }
  const order = await Order.findOne(filter);
  if (!order) {
    throw new AppError('Order not found', 404);
  }
  return res.json({ order: orderView(order) });
}

async function payOrder(req, res) {
  validatePin((req.body || {}).pin);
  const userWithPin = await User.findById(req.user._id).select('+pin');
  if (!userWithPin || !(await bcrypt.compare(req.body.pin, userWithPin.pin))) {
    throw new AppError('Incorrect PIN', 400);
  }
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Order not found', 404);
  }

  const initialOrder = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!initialOrder) {
    throw new AppError('Order not found', 404);
  }
  if (initialOrder.status === 'paid') {
    throw new AppError('This order is already paid', 400);
  }
  if (initialOrder.status === 'cancelled') {
    throw new AppError('This order was cancelled', 400);
  }

  const shop = await User.findOne({ username: process.env.SHOP_USERNAME });
  if (!shop) {
    throw new AppError('Shop account is not configured', 500);
  }
  if (shop._id.equals(req.user._id)) {
    throw new AppError('The shop account cannot buy from itself', 400);
  }

  const session = await mongoose.startSession();
  let result;
  try {
    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: req.params.id,
        user: req.user._id
      }).session(session);
      if (!order) {
        throw new AppError('Order not found', 404);
      }
      if (order.status === 'paid') {
        throw new AppError('This order is already paid', 400);
      }
      if (order.status === 'cancelled') {
        throw new AppError('This order was cancelled', 400);
      }

      for (const item of order.items) {
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: item.product,
            isActive: true,
            stock: { $gte: item.quantity }
          },
          { $inc: { stock: -item.quantity } },
          { new: true, session }
        );
        if (!updatedProduct) {
          const currentProduct = await Product.findById(item.product).session(session);
          if (!currentProduct || !currentProduct.isActive) {
            throw new AppError(`${item.name} is no longer available`, 400);
          }
          throw new AppError(`Only ${currentProduct.stock} left of ${item.name}`, 400);
        }
      }

      const sender = await User.findOneAndUpdate(
        { _id: req.user._id, balance: { $gte: order.total } },
        { $inc: { balance: -order.total } },
        { new: true, session }
      );
      if (!sender) {
        throw new AppError('Insufficient balance. Fund your wallet and try again.', 400);
      }
      const creditedShop = await User.updateOne(
        { _id: shop._id },
        { $inc: { balance: order.total } },
        { session }
      );
      if (!creditedShop.matchedCount) {
        throw new AppError('Shop account is not configured', 500);
      }

      const [transaction] = await Transaction.create([{
        reference: generateReference(),
        type: 'purchase',
        sender: sender._id,
        receiver: shop._id,
        amount: order.total,
        order: order._id,
        note: `Order #${order._id.toString().slice(-6)}`
      }], { session });
      const paidOrder = await Order.findOneAndUpdate(
        { _id: order._id, status: 'pending' },
        { status: 'paid', paidAt: new Date(), transaction: transaction._id },
        { new: true, session }
      );
      if (!paidOrder) {
        throw new AppError('This order is already paid', 400);
      }
      result = { order: paidOrder, balance: sender.balance, transaction };
    });
  } finally {
    await session.endSession();
  }

  return res.json({
    order: {
      id: result.order._id.toString(),
      status: result.order.status,
      paidAt: result.order.paidAt,
      total: result.order.total
    },
    balance: result.balance,
    transaction: {
      reference: result.transaction.reference,
      type: result.transaction.type,
      amount: result.transaction.amount
    }
  });
}

async function cancelOrder(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Order not found', 404);
  }
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, status: 'pending' },
    { status: 'cancelled' },
    { new: true }
  );
  if (!order) {
    const existing = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!existing) {
      throw new AppError('Order not found', 404);
    }
    throw new AppError('Only pending orders can be cancelled', 400);
  }
  return res.json({ order: orderView(order) });
}

module.exports = {
  createOrder,
  listOrders,
  getOrder,
  payOrder,
  cancelOrder,
  orderView
};
