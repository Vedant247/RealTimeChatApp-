const mongoose = require('mongoose');

const reactionSchema = new mongoose.Schema(
  {
    emoji: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Sender is required'],
      index: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Receiver is required'],
      index: true,
    },
    type: {
      type: String,
      enum: ['text', 'image'],
      default: 'text',
    },
    content: {
      type: String,
      trim: true,
      maxlength: [2000, 'Message cannot exceed 2000 characters'],
      default: '',
    },
    imageUrl: {
      type: String,
      default: null,
    },
    readAt: {
      type: Date,
      default: null,
    },
    reactions: [reactionSchema],
  },
  {
    timestamps: true,
  }
);

messageSchema.pre('validate', function validateContent(next) {
  if (this.type === 'image') {
    if (!this.imageUrl) {
      return next(new Error('Image URL is required for image messages'));
    }
  } else if (!this.content) {
    return next(new Error('Message content is required'));
  }
  return next();
});

messageSchema.index({ sender: 1, receiver: 1, createdAt: -1 });
messageSchema.index({ receiver: 1, sender: 1, createdAt: -1 });
messageSchema.index({ receiver: 1, readAt: 1 });

const Message = mongoose.model('Message', messageSchema);

module.exports = Message;
