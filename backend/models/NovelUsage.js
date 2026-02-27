const mongoose = require('mongoose');

const NovelUsageSchema = new mongoose.Schema({
  novelId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Novel", 
    required: true 
  },
  novelTitle: { 
    type: String, 
    required: true 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  username: { 
    type: String, 
    required: true 
  },
  action: { 
    type: String, 
    enum: ['view', 'read', 'purchase', 'bookmark', 'review'], 
    required: true 
  },
  duration: { 
    type: Number, 
    default: 0
  },
  timestamp: { 
    type: Date, 
    default: Date.now 
  },
  ipAddress: { 
    type: String 
  },
  userAgent: { 
    type: String 
  }
}, { timestamps: true });

NovelUsageSchema.index({ timestamp: 1 });
NovelUsageSchema.index({ novelId: 1, timestamp: 1 });
NovelUsageSchema.index({ userId: 1, timestamp: 1 });

module.exports = mongoose.model('NovelUsage', NovelUsageSchema); 