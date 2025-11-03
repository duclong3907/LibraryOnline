const { Schema, model } = require('mongoose');

const borrowSchema = new Schema(
  {
    bookId: { type: Number, required: true },
    bookTitle: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    borrowDate: { type: Date, required: true },
    returnDate: { type: Date, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected', 'returned'], default: 'pending' },
    phone: { type: String },
    note: { type: String },
  },
  { timestamps: true }
);

module.exports = model('Borrow', borrowSchema);

