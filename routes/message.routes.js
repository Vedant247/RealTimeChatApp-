const express = require('express');
const { getConversation } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/:userId', getConversation);

module.exports = router;
