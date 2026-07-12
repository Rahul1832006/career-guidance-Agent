const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const chatSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: { type: String, default: 'New Conversation' },
    messages: [messageSchema],
    isActive: { type: Boolean, default: true },
    category: {
      type: String,
      enum: ['career', 'college', 'placement', 'skill', 'resume', 'interview', 'roadmap', 'general'],
      default: 'general',
    },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Chat', chatSchema);
