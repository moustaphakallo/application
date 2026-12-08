const mongoose = require('mongoose');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

function isValidImageUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (error) {
    return false;
  }
}

function validateProductInput(body, partial) {
  const allowed = ['name', 'description', 'price', 'imageUrl', 'stock'];
  const input = {};
  for (const field of allowed) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      input[field] = body[field];
    }
  }
  if (Object.prototype.hasOwnProperty.call(body, 'isActive')) {
    input.isActive = body.isActive;
  }
  if (partial && Object.keys(input).length === 0) {
    throw new AppError('Provide at least one product field to update', 400);
  }
  for (const field of allowed) {
    if (!partial && !Object.prototype.hasOwnProperty.call(input, field)) {
      throw new AppError(`${field} is required`, 400);
    }
    if (!Object.prototype.hasOwnProperty.call(input, field)) {
      continue;
    }
    const value = input[field];
    if (field === 'name' && (typeof value !== 'string' || value.trim().length < 2 || value.trim().length > 80)) {
      throw new AppError('name must be between 2 and 80 characters', 400);
    }
    if (field === 'description' && (typeof value !== 'string' || value.trim().length < 1 || value.trim().length > 500)) {
      throw new AppError('description must be at most 500 characters', 400);
    }
    if (field === 'price' && (!Number.isInteger(value) || value < 1)) {
      throw new AppError('price must be a whole number of at least 1', 400);
    }
    if (field === 'stock' && (!Number.isInteger(value) || value < 0)) {
      throw new AppError('stock must be a whole number of at least 0', 400);
    }
    if (field === 'imageUrl' && (typeof value !== 'string' || !isValidImageUrl(value.trim()))) {
      throw new AppError('imageUrl must be a valid http or https URL', 400);
    }
  }
  if (Object.prototype.hasOwnProperty.call(input, 'isActive') && typeof input.isActive !== 'boolean') {
    throw new AppError('isActive must be a boolean', 400);
  }
  for (const field of ['name', 'description', 'imageUrl']) {
    if (typeof input[field] === 'string') {
      input[field] = input[field].trim();
    }
  }
  return input;
}

function productView(product, includeActive = false) {
  return {
    id: product._id.toString(),
    name: product.name,
    description: product.description,
    price: product.price,
    imageUrl: product.imageUrl,
    stock: product.stock,
    ...(includeActive ? { isActive: product.isActive } : {})
  };
}

async function listProducts(req, res) {
  const products = await Product.find({ isActive: true }).sort({ createdAt: -1 });
  return res.json({ products: products.map(productView) });
}

async function getProduct(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Product not found', 404);
  }
  const product = await Product.findOne({ _id: req.params.id, isActive: true });
  if (!product) {
    throw new AppError('Product not found', 404);
  }
  return res.json({ product: productView(product) });
}

async function createProduct(req, res) {
  const input = validateProductInput(req.body || {}, false);
  const product = await Product.create(input);
  return res.status(201).json({ product: productView(product) });
}

async function updateProduct(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Product not found', 404);
  }
  const input = validateProductInput(req.body || {}, true);
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }
  Object.assign(product, input);
  await product.save();
  return res.json({ product: productView(product) });
}

async function hideProduct(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Product not found', 404);
  }
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true, runValidators: true }
  );
  if (!product) {
    throw new AppError('Product not found', 404);
  }
  return res.json({ message: 'Product hidden' });
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  hideProduct,
  productView,
  validateProductInput
};
