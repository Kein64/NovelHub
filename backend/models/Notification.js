const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  type: { type: String, required: true }, // e.g., 'duplicate_novel_attempt'
  message: { type: String, required: true },
  meta: { type: Object, default: {} }, // arbitrary data: { title, authorId, authorUsername }
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Notification', NotificationSchema);


