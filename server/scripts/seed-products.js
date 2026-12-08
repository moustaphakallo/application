require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const { seedProducts } = require('./seed');

async function seedProductCatalog() {
  await connectDB();
  const productCount = await seedProducts();
  console.log(`Seed complete: ${productCount} products ensured.`);
}

seedProductCatalog()
  .catch((error) => {
    console.error('Product seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
