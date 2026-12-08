const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  reference: {
    type: String,
    required: true,
    unique: true,
    match: /^PS-\d{8}-[A-Z0-9]{6}$/
  },
  type: {
    type: String,
    enum: ['funding', 'transfer', 'purchase'],
    required: true
  },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 1,
    validate: Number.isInteger
  },
  note: { type: String, maxlength: 100, trim: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
  status: { type: String, enum: ['success'], default: 'success' }
}, { timestamps: true });

transactionSchema.index({ sender: 1 });
transactionSchema.index({ receiver: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
