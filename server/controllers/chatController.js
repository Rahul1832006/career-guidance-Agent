const Chat = require('../models/Chat');
const Profile = require('../models/Profile');
const ActivityLog = require('../models/ActivityLog');
const { createError } = require('../utils/helpers');
const { getChatbotResponse } = require('../services/aiService');

// @desc    Send message and get AI response
// @route   POST /api/chat/message
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { message, chatId, category = 'general' } = req.body;
    if (!message || !message.trim()) return next(createError(400, 'Message is required'));

    // Get user context from profile
    const profile = await Profile.findOne({ user: req.user._id });
    const userContext = {
      name: req.user.name,
      education: profile ? `${profile.education?.degree} in ${profile.education?.department}` : '',
      skills: profile?.skills?.programmingLanguages?.join(', ') || '',
      dreamJob: profile?.dreamJob || '',
    };

    let chat;

    if (chatId) {
      chat = await Chat.findOne({ _id: chatId, user: req.user._id });
      if (!chat) return next(createError(404, 'Chat not found'));
    } else {
      // Create new chat
      chat = await Chat.create({
        user: req.user._id,
        title: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
        category,
        messages: [],
      });
    }

    // Add user message
    chat.messages.push({ role: 'user', content: message });

    // Get AI response
    const messagesToSend = chat.messages.slice(-10); // Last 10 messages for context
    const aiResponse = await getChatbotResponse(
      messagesToSend.map((m) => ({ role: m.role, content: m.content })),
      userContext
    );

    // Add AI response
    chat.messages.push({ role: 'assistant', content: aiResponse });
    chat.lastMessageAt = new Date();

    await chat.save();

    await ActivityLog.create({
      user: req.user._id,
      action: 'Chat Message',
      description: 'Sent message to AI chatbot',
      type: 'chat',
    });

    res.status(200).json({
      success: true,
      data: {
        chatId: chat._id,
        userMessage: message,
        aiResponse,
        messages: chat.messages,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all chats
// @route   GET /api/chat
// @access  Private
const getChats = async (req, res, next) => {
  try {
    const chats = await Chat.find({ user: req.user._id, isActive: true })
      .select('title category lastMessageAt messages')
      .sort({ lastMessageAt: -1 })
      .limit(50);

    const chatsWithPreview = chats.map((chat) => ({
      _id: chat._id,
      title: chat.title,
      category: chat.category,
      lastMessageAt: chat.lastMessageAt,
      messageCount: chat.messages.length,
      lastMessage: chat.messages[chat.messages.length - 1]?.content?.substring(0, 100) || '',
    }));

    res.status(200).json({ success: true, data: { chats: chatsWithPreview } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single chat
// @route   GET /api/chat/:id
// @access  Private
const getChat = async (req, res, next) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chat) return next(createError(404, 'Chat not found'));
    res.status(200).json({ success: true, data: { chat } });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete chat
// @route   DELETE /api/chat/:id
// @access  Private
const deleteChat = async (req, res, next) => {
  try {
    const chat = await Chat.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!chat) return next(createError(404, 'Chat not found'));
    res.status(200).json({ success: true, message: 'Chat deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear chat history
// @route   DELETE /api/chat/:id/messages
// @access  Private
const clearChatMessages = async (req, res, next) => {
  try {
    const chat = await Chat.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { messages: [], lastMessageAt: new Date() },
      { new: true }
    );
    if (!chat) return next(createError(404, 'Chat not found'));
    res.status(200).json({ success: true, message: 'Chat cleared' });
  } catch (error) {
    next(error);
  }
};

module.exports = { sendMessage, getChats, getChat, deleteChat, clearChatMessages };
