const mongoose = require('mongoose');

async function connectToDatabase(mongoUrl) {
  if (!mongoUrl) {
    throw new Error('Missing MONGO_URL environment variable');
  }
  await mongoose.connect(mongoUrl, {
    autoIndex: true,
  });
}

module.exports = { connectToDatabase };


