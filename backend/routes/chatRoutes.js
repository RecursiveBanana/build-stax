const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { accessChat, fetchChats, sendMessage, allMessages, editMessage, deleteMessage } = require('../controllers/chatController');

const router = express.Router();

router.route('/').post(protect, accessChat);
router.route('/').get(protect, fetchChats);
router.route('/message').post(protect, sendMessage);
router.route('/message/:messageId').put(protect, editMessage).delete(protect, deleteMessage);
router.route('/:chatId').get(protect, allMessages);

module.exports = router;
