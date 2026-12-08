const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'name is required'],
    trim: true,
    minlength: [2, 'name must be at least 2 characters'],
    maxlength: [80, 'name must be at most 80 characters']
  },
  description: {
    type: String,
    required: [true, 'description is required'],
    trim: true,
    maxlength: [500, 'description must be at most 500 characters']
  },
  price: {
    type: Number,
    required: [true, 'price is required'],
    min: [1, 'price must be at least 1'],
    validate: { validator: Number.isInteger, message: 'price must be a whole number' }
  },
  imageUrl: {
    type: String,
    required: [true, 'imageUrl is required'],
    trim: true
  },
  stock: {
    type: Number,
    required: [true, 'stock is required'],
    min: [0, 'stock cannot be negative'],
    validate: { validator: Number.isInteger, message: 'stock must be a whole number' }
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
