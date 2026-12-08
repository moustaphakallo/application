const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  name: { type: String, required: true },
  price: {
    type: Number,
    required: true,
    min: 1,
    validate: Number.isInteger
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    max: 10,
    validate: Number.isInteger
  }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  items: {
    type: [orderItemSchema],
    required: true,
    validate: {
      validator: (items) => items.length > 0,
      message: 'An order must contain at least one item'
    }
  },
  total: {
    type: Number,
    required: true,
    min: 1,
    validate: Number.isInteger
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'cancelled'],
    default: 'pending'
  },
  paidAt: { type: Date, default: null },
  transaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction',
    default: null
  }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
