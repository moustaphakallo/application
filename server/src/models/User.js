const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'fullName is required'],
    trim: true,
    minlength: [2, 'fullName must be at least 2 characters'],
    maxlength: [60, 'fullName must be at most 60 characters']
  },
  username: {
    type: String,
    required: [true, 'username is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[a-z0-9_]{3,20}$/, 'username must be 3 to 20 lowercase letters, numbers, or underscores']
  },
  phone: {
    type: String,
    required: [true, 'phone is required'],
    unique: true,
    trim: true,
    match: [/^[0-9]{8,15}$/, 'phone must contain 8 to 15 digits']
  },
  password: {
    type: String,
    required: [true, 'password is required'],
    select: false
  },
  pin: {
    type: String,
    required: [true, 'pin is required'],
    select: false
  },
  role: {
    type: String,
    enum: ['customer', 'admin'],
    default: 'customer'
  },
  balance: {
    type: Number,
    min: 0,
    default: 0,
    validate: { validator: Number.isInteger, message: 'balance must be a whole number' }
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
