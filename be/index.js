const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const { connectToDatabase } = require('./db');
const Book = require('./models/Book');
const Category = require('./models/Category');
const User = require('./models/User');
const Borrow = require('./models/Borrow');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Helper: delete file in uploads if local path
function deleteUploadIfLocal(urlPath) {
  try {
    if (!urlPath || typeof urlPath !== 'string') return;
    if (!urlPath.startsWith('/uploads/')) return;
    const filePath = path.join(__dirname, urlPath);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (_) {}
}

// Multer storage config
const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (_req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    cb(null, unique + '-' + safeName);
  },
});
const upload = multer({ storage });

// Load data helpers
function readJson(fileName) {
  const filePath = path.join(__dirname, 'data', fileName);
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw);
}

async function seedIfEmpty() {
  const booksCount = await Book.estimatedDocumentCount();
  const categoriesCount = await Category.estimatedDocumentCount();
  const usersCount = await User.estimatedDocumentCount();
  if (categoriesCount === 0) {
    const categories = readJson('categories.json');
    await Category.insertMany(categories);
  }
  if (booksCount === 0) {
    const books = readJson('books.json');
    await Book.insertMany(books);
  }
  if (usersCount === 0) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    await User.create({ email: 'admin@example.com', name: 'Admin', role: 'admin', passwordHash });
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// DB health
app.get('/api/health/db', (_req, res) => {
  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const state = mongoose.connection.readyState;
  res.json({ state, stateText: stateMap[state] || 'unknown' });
});

// Auth helpers
function signToken(user) {
  const payload = { sub: user._id.toString(), email: user.email, role: user.role };
  const secret = process.env.JWT_SECRET || 'dev-secret';
  return jwt.sign(payload, secret, { expiresIn: '7d' });
}

function authMiddleware(req, res, next) {
  const hdr = req.headers.authorization || '';
  const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const secret = process.env.JWT_SECRET || 'dev-secret';
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ message: 'Email already registered' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, name, passwordHash, role: 'user' });
  const token = signToken(user);
  res.status(201).json({ token, user: { email: user.email, name: user.name, role: user.role } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  const token = signToken(user);
  res.json({ token, user: { email: user.email, name: user.name, role: user.role } });
});

app.get('/api/me', authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.sub).select('email name role').lean();
  res.json(user);
});

// Users management (admin only)
app.get('/api/users', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const items = await User.find().select('email name role createdAt updatedAt').sort({ createdAt: -1 }).lean();
  res.json(items);
});

app.get('/api/users/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const user = await User.findById(req.params.id).select('email name role createdAt updatedAt').lean();
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

app.put('/api/users/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const data = req.body;
  const updates = {};
  if (data.name !== undefined) updates.name = data.name;
  if (data.role !== undefined && ['user', 'admin'].includes(data.role)) updates.role = data.role;
  if (data.email !== undefined) {
    const exists = await User.findOne({ email: data.email, _id: { $ne: req.params.id } });
    if (exists) return res.status(409).json({ message: 'Email already exists' });
    updates.email = data.email;
  }
  if (data.password) updates.passwordHash = await bcrypt.hash(data.password, 10);
  const updated = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('email name role createdAt updatedAt').lean();
  if (!updated) return res.status(404).json({ message: 'User not found' });
  res.json(updated);
});

app.delete('/api/users/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  if (req.user.sub === req.params.id) return res.status(400).json({ message: 'Cannot delete yourself' });
  const deleted = await User.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'User not found' });
  res.json({ success: true });
});

// Upload image
app.post('/api/upload', upload.single('image'), (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ message: 'No file uploaded' });
  const urlPath = `/uploads/${file.filename}`;
  res.json({ url: urlPath });
});

// Categories
app.get('/api/categories', async (_req, res) => {
  const items = await Category.find().sort({ id: 1 }).lean();
  res.json(items);
});

app.post('/api/categories', async (req, res) => {
  const data = req.body;
  if (typeof data.id !== 'number' || !data.name) {
    return res.status(400).json({ message: 'Invalid category payload' });
  }
  const created = await Category.create(data);
  res.status(201).json(created);
});

app.put('/api/categories/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ message: 'Invalid id' });
  const prev = await Category.findOne({ id }).lean();
  const updated = await Category.findOneAndUpdate({ id }, req.body, { new: true });
  if (!updated) return res.status(404).json({ message: 'Category not found' });
  if (prev && req.body.image && req.body.image !== prev.image) {
    deleteUploadIfLocal(prev.image);
  }
  res.json(updated);
});

app.delete('/api/categories/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ message: 'Invalid id' });
  const numBooks = await Book.countDocuments({ categoryId: id });
  if (numBooks > 0) return res.status(409).json({ message: 'Cannot delete category with existing books' });
  const doc = await Category.findOne({ id }).lean();
  const deleted = await Category.findOneAndDelete({ id });
  if (!deleted) return res.status(404).json({ message: 'Category not found' });
  if (doc && doc.image) deleteUploadIfLocal(doc.image);
  res.json({ success: true });
});

// Books
app.get('/api/books', async (req, res) => {
  const { categoryId } = req.query;
  const query = categoryId ? { categoryId: Number(categoryId) } : {};
  const items = await Book.find(query).sort({ createdAt: -1 }).lean();
  res.json(items);
});

app.get('/api/books/:id', async (req, res) => {
  const id = Number(req.params.id);
  const book = await Book.findOne({ id }).lean();
  if (!book) return res.status(404).json({ message: 'Book not found' });
  res.json(book);
});

app.post('/api/books', async (req, res) => {
  const data = req.body;
  if (!data.title || !data.author) {
    return res.status(400).json({ message: 'Missing title or author' });
  }
  if (!data.categoryId) {
    return res.status(400).json({ message: 'Missing categoryId' });
  }
  // Auto-generate incremental id based on max existing id
  const last = await Book.findOne({}, {}, { sort: { id: -1 } });
  data.id = last ? last.id + 1 : 1;
  // Auto-fill category name from categoryId if not provided
  if (!data.category && data.categoryId) {
    const cat = await Category.findOne({ id: data.categoryId });
    if (!cat) return res.status(400).json({ message: 'Category not found' });
    data.category = cat.name;
  }
  const created = await Book.create(data);
  res.status(201).json(created);
});

app.put('/api/books/:id', async (req, res) => {
  const id = Number(req.params.id);
  const data = req.body;
  // Auto-fill category name from categoryId if not provided
  if (!data.category && data.categoryId) {
    const cat = await Category.findOne({ id: data.categoryId });
    if (!cat) return res.status(400).json({ message: 'Category not found' });
    data.category = cat.name;
  }
  const prev = await Book.findOne({ id }).lean();
  const updated = await Book.findOneAndUpdate({ id }, data, { new: true });
  if (!updated) return res.status(404).json({ message: 'Book not found' });
  if (prev && data.coverImage && data.coverImage !== prev.coverImage) {
    deleteUploadIfLocal(prev.coverImage);
  }
  res.json(updated);
});

app.delete('/api/books/:id', async (req, res) => {
  const id = Number(req.params.id);
  const doc = await Book.findOne({ id }).lean();
  const result = await Book.findOneAndDelete({ id });
  if (!result) return res.status(404).json({ message: 'Book not found' });
  if (doc && doc.coverImage) deleteUploadIfLocal(doc.coverImage);
  res.json({ success: true });
});

// Borrows
app.post('/api/borrows', authMiddleware, async (req, res) => {
  const { bookId, borrowDate, returnDate, phone, note } = req.body || {};
  if (!bookId || !borrowDate || !returnDate) {
    return res.status(400).json({ message: 'Missing required fields' });
  }
  const book = await Book.findOne({ id: Number(bookId) }).lean();
  if (!book) return res.status(404).json({ message: 'Book not found' });
  const user = await User.findById(req.user.sub);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const borrow = await Borrow.create({
    bookId: Number(bookId),
    bookTitle: book.title,
    userId: user._id,
    userName: user.name || user.email,
    userEmail: user.email,
    borrowDate: new Date(borrowDate),
    returnDate: new Date(returnDate),
    phone,
    note,
    status: 'pending',
  });
  res.status(201).json(borrow);
});

// Phải đặt /api/borrows/me trước /api/borrows để Express match đúng
app.get('/api/borrows/me', authMiddleware, async (req, res) => {
  const items = await Borrow.find({ userId: req.user.sub }).sort({ createdAt: -1 }).lean();
  res.json(items);
});

app.get('/api/borrows', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const items = await Borrow.find().sort({ createdAt: -1 }).lean();
  res.json(items);
});

app.put('/api/borrows/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const { status } = req.body || {};
  if (!status || !['pending', 'approved', 'rejected', 'returned'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  const updated = await Borrow.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!updated) return res.status(404).json({ message: 'Borrow not found' });
  res.json(updated);
});

async function start() {
  const mongoUrl = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/thuvien';
  await connectToDatabase(mongoUrl);
  await seedIfEmpty();
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`API server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server', err);
  process.exit(1);
});


