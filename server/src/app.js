const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const AppError = require('./utils/AppError');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/auth.Routes');
const userRoutes = require('./routes/user.Routes');
const walletRoutes = require('./routes/wallet.Routes');
const productRoutes = require('./routes/product.Routes');
const orderRoutes = require('./routes/order.Routes');
const adminRoutes = require('./routes/admin.Routes');

const app = express();
const clientUrl = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.trim().replace(/\/+$/, '')
  : '';
const corsOptions = clientUrl
  ? { origin: clientUrl }
  : {};

app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (req, res) => {
  try {
    await connectDB();
    return res.status(200).json({ status: 'ok' });
  } catch (error) {
    console.error(`Database unavailable: ${error.message}`);
    return res.status(503).json({ status: 'database-unavailable' });
  }
});

app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    return next();
  } catch (error) {
    console.error(`Database unavailable: ${error.message}`);
    return res.status(503).json({
      message: 'Database unavailable. Configure a valid MONGODB_URI and ensure the database is running.',
    });
  }
});
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return next(new AppError('Invalid JSON body', 400));
  }
  return next(error);
});
app.use(errorHandler);

module.exports = app;
