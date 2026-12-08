const mongoose = require('mongoose');

let connectionPromise;

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is required');
  }
  if (uri.includes('username:password') || uri.includes('cluster0.example')) {
    throw new Error('MONGODB_URI is still using the example credentials');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = mongoose.connect(uri).then(
    () => {
      connectionPromise = null;
      return mongoose.connection;
    },
    (error) => {
      connectionPromise = null;
      throw error;
    }
  );

  return connectionPromise;
}

module.exports = connectDB;
