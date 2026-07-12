const express = require('express');
const router = express.Router();
const { sendMessage, getChats, getChat, deleteChat, clearChatMessages } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');
const { chatValidators } = require('../utils/validators');
const validate = require('../middleware/validate');

router.use(protect);

router.post('/message', aiLimiter, chatValidators.message, validate, sendMessage);
router.get('/', getChats);
router.get('/:id', getChat);
router.delete('/:id', deleteChat);
router.delete('/:id/messages', clearChatMessages);

module.exports = router;
