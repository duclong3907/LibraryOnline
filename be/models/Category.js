const { Schema, model } = require('mongoose');

const categorySchema = new Schema(
  {
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String },
    bookCount: { type: Number, default: 0 },
    image: { type: String },
  },
  { timestamps: true }
);

module.exports = model('Category', categorySchema);


