const mongoose = require('mongoose');

const NovelSchema = new mongoose.Schema({
  title: { type: String, required: true },
  normalizedTitle: { type: String, required: true, index: true, unique: true },
  author: { type: String, required: true },
  genre: { type: String, required: true },
  cover: { type: String },
  content: { type: String, required: true },
  description: { type: String, default: "" },
  isbn: { type: String },
  premium: { type: Boolean, default: false },
  averageRating: { type: Number, default: 0 },
  reviews: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      username: String,
      rating: { type: Number, min: 1, max: 5 },
      comment: String
    }
  ]
}, { timestamps: true });

// Normalize title to enforce global uniqueness regardless of casing/spacing/punctuation
function normalizeTitle(raw) {
  if (!raw) return "";
  return raw
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics
    .replace(/[^a-z0-9]+/g, ' ') // non-alphanumerics to space
    .trim()
    .replace(/\s+/g, ' '); // collapse spaces
}

NovelSchema.pre('validate', function(next) {
  this.normalizedTitle = normalizeTitle(this.title);
  next();
});

module.exports = mongoose.model('Novel', NovelSchema);