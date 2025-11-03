/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { connectToDatabase } = require('../db');
const Book = require('../models/Book');
const Category = require('../models/Category');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

function readJson(fileName) {
  const filePath = path.join(__dirname, '..', 'data', fileName);
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw);
}

async function main() {
  const mongoUrl = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/thuvien';
  await connectToDatabase(mongoUrl);

  const categories = readJson('categories.json');
  const books = readJson('books.json');
  const users = readJson('users.json');

  const doReset = process.argv.includes('--reset');

  if (doReset) {
    console.log('Dropping collections if exist...');
    await Promise.allSettled([
      Category.collection.drop().catch(() => {}),
      Book.collection.drop().catch(() => {}),
      User.collection.drop().catch(() => {}),
    ]);
  }

  // Upsert categories by id
  console.log('Seeding categories...');
  for (const c of categories) {
    await Category.updateOne({ id: c.id }, { $set: c }, { upsert: true });
  }
  console.log('Seeding books...');
  for (const b of books) {
    await Book.updateOne({ id: b.id }, { $set: b }, { upsert: true });
  }

  console.log('Seeding users...');
  for (const u of users) {
    const passwordHash = await bcrypt.hash(u.password, 10);
    const toSet = { email: u.email, name: u.name, role: u.role || 'user', passwordHash };
    await User.updateOne({ email: u.email }, { $set: toSet }, { upsert: true });
  }

  console.log('Seed completed.');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


