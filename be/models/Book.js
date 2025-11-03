const { Schema, model } = require('mongoose');

const bookSchema = new Schema(
  {
    id: { type: Number, required: true, unique: true },
    title: { type: String, required: true },
    author: { type: String, required: true },
    categoryId: { type: Number, required: true },
    category: { type: String, required: true },
    description: { type: String },
    coverImage: { type: String },
    rating: { type: Number, default: 0 },
    readCount: { type: Number, default: 0 },
    publishYear: { type: Number },
    pages: { type: Number },
    content: { type: String },
  },
  { timestamps: true }
);

module.exports = model('Book', bookSchema);


