const messageService = require('../services/message.service');
const asyncHandler = require('../middleware/asyncHandler');
const formatMessage = require('../utils/formatMessage');

const getConversation = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { limit, before } = req.query;

  const result = await messageService.getConversation(req.user._id, userId, {
    limit,
    before,
  });

  res.status(200).json({
    success: true,
    data: {
      messages: result.messages.map(formatMessage),
      hasMore: result.hasMore,
      nextCursor: result.nextCursor,
    },
  });
});

module.exports = {
  getConversation,
};
