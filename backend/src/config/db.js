const mongoose = require('mongoose');

// Connect to MongoDB using the address stored in .env
async function connectDB(uri = process.env.MONGO_URI) {
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

module.exports = connectDB;
