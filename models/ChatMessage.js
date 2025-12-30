const mongoose = require('mongoose');

const ChatMessageSchema = new mongoose.Schema({
  userQuestion: {
    type: String,
    required: true,
  },
  detectedLanguage: {
    type: String,
    default: 'en',
  },
  response: {
    type: String,
    required: true,
  },
  correctedCode: {
    type: String,
    default: '',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  conversationId: {
    type: String,
    default: '',
  },
  // Legacy fields for backward compatibility
  message: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Index for faster queries
ChatMessageSchema.index({ conversationId: 1, timestamp: -1 });

module.exports = mongoose.model('ChatMessage', ChatMessageSchema);

