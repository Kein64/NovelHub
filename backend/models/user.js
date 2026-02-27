const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ['reader', 'author', 'admin'], default: 'reader' },
  isBlacklisted: { type: Boolean, default: false },
  blacklistReason: { type: String, default: "" },
  bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: "Novel" }],
  recentlyViewed: [{ type: mongoose.Schema.Types.ObjectId, ref: "Novel" }],
  purchases: [{ type: mongoose.Schema.Types.ObjectId, ref: "Novel" }]
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
