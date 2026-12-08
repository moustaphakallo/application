require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Product = require('../src/models/Product');

const products = [
  {
    name: 'Blue Sneakers',
    description: 'Light running shoes for everyday use.',
    price: 12000,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff',
    stock: 5
  },
  {
    name: 'Classic Wristwatch',
    description: 'A clean, durable watch for every occasion.',
    price: 18500,
    imageUrl: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d',
    stock: 8
  },
  {
    name: 'Leather Backpack',
    description: 'A spacious backpack with a timeless finish.',
    price: 24000,
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62',
    stock: 6
  },
  {
    name: 'Wireless Headphones',
    description: 'Comfortable over-ear headphones with clear sound.',
    price: 32000,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
    stock: 4
  },
  {
    name: 'Everyday Sunglasses',
    description: 'Lightweight sunglasses with a classic frame.',
    price: 9500,
    imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083',
    stock: 10
  },
  {
    name: 'Cotton T-Shirt',
    description: 'Soft, breathable cotton in a versatile fit.',
    price: 6500,
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab',
    stock: 12
  },
  {
    name: 'Running Shoes',
    description: 'Supportive trainers made for daily movement.',
    price: 27000,
    imageUrl: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d',
    stock: 7
  },
  {
    name: 'Canvas Tote Bag',
    description: 'A reusable everyday tote with plenty of room.',
    price: 4500,
    imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7',
    stock: 15
  },
  {
    name: 'Minimalist Watch',
    description: 'A modern everyday watch with a clean, versatile design.',
    price: 22000,
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30',
    stock: 6
  },
  {
    name: 'Digital Camera',
    description: 'A compact camera for capturing everyday moments.',
    price: 58000,
    imageUrl: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f',
    stock: 3
  },
  {
    name: 'Leather Handbag',
    description: 'A structured handbag designed for daily essentials.',
    price: 28000,
    imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3',
    stock: 5
  },
  {
    name: 'Shoulder Bag',
    description: 'A practical shoulder bag with a timeless silhouette.',
    price: 19500,
    imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa',
    stock: 7
  },
  {
    name: 'Casual Jacket',
    description: 'A versatile jacket for cool days and relaxed outings.',
    price: 34000,
    imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5',
    stock: 4
  },
  {
    name: 'Summer Dress',
    description: 'A light, comfortable dress for warm-weather days.',
    price: 16500,
    imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d',
    stock: 8
  },
  {
    name: 'Smartphone',
    description: 'A sleek smartphone for staying connected on the go.',
    price: 95000,
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9',
    stock: 3
  },
  {
    name: 'Wireless Earbuds',
    description: 'Compact wireless earbuds for music and calls.',
    price: 22000,
    imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab',
    stock: 9
  },
  {
    name: 'Studio Headphones',
    description: 'Over-ear headphones made for immersive listening.',
    price: 36500,
    imageUrl: 'https://images.unsplash.com/photo-1583394838336-acd977736f90',
    stock: 5
  },
  {
    name: 'Casual Shirt',
    description: 'An easy-to-style shirt for workdays and weekends.',
    price: 11000,
    imageUrl: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234',
    stock: 10
  },
  {
    name: 'Smart Watch',
    description: 'A smart watch to keep your daily activity at a glance.',
    price: 42000,
    imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12',
    stock: 4
  },
  {
    name: 'Lightweight Blouse',
    description: 'A breezy blouse with a relaxed, everyday fit.',
    price: 12500,
    imageUrl: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c',
    stock: 8
  }
];

async function seedProducts() {
  await Product.init();

  for (const product of products) {
    await Product.updateOne(
      { name: product.name },
      { $setOnInsert: { ...product, isActive: true } },
      { upsert: true, runValidators: true }
    );
  }

  await Product.updateOne(
    {
      name: 'Running Shoes',
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff'
    },
    { $set: { imageUrl: products.find((product) => product.name === 'Running Shoes').imageUrl } },
    { runValidators: true }
  );

  return products.length;
}

async function seed() {
  const username = (process.env.SHOP_USERNAME || 'pocketshop').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const pin = process.env.ADMIN_PIN;
  const phone = process.env.ADMIN_PHONE || '08000000000';
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    throw new Error('SHOP_USERNAME must be 3 to 20 lowercase letters, numbers, or underscores');
  }
  if (!password || password.length < 6) {
    throw new Error('Set ADMIN_PASSWORD to at least 6 characters before seeding');
  }
  if (!/^[0-9]{4}$/.test(pin || '')) {
    throw new Error('Set ADMIN_PIN to exactly 4 digits before seeding');
  }
  if (!/^[0-9]{8,15}$/.test(phone)) {
    throw new Error('ADMIN_PHONE must contain 8 to 15 digits');
  }

  await connectDB();
  await Promise.all([User.init(), Product.init()]);

  let admin = await User.findOne({ username });
  if (!admin) {
    if (await User.exists({ phone })) {
      throw new Error('ADMIN_PHONE is already registered to another account');
    }
    const [hashedPassword, hashedPin] = await Promise.all([
      bcrypt.hash(password, 10),
      bcrypt.hash(pin, 10)
    ]);
    admin = await User.create({
      fullName: 'PocketShop Admin',
      username,
      phone,
      password: hashedPassword,
      pin: hashedPin,
      role: 'admin',
      balance: 0
    });
  } else if (admin.role !== 'admin') {
    throw new Error('SHOP_USERNAME already belongs to a non-admin user');
  }

  await seedProducts();

  console.log(`Seed complete: admin @${admin.username}, ${products.length} products ensured.`);
}

if (require.main === module) {
  seed()
    .catch((error) => {
      console.error('Seed failed:', error.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
    });
}

module.exports = { seedProducts };
