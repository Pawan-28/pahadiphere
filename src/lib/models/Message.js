const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    message: {
      type: String,
      trim: true,
      required: function() { return !this.imageUrl; }
    },
    imageUrl: {
      type: String,
      trim: true,
      required: function() { return !this.message; }
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    messageType: {
      type: String,
      enum: ['text', 'image'],
      default: 'text',
      required: true,
    },
    // NEW FIELD: Seen status
    seen: {
      type: Boolean,
      default: false, // Messages are unread by default
      index: true,
    },
    seenAt: { // Optional: Timestamp for when it was seen
      type: Date,
      required: false,
    }
  },
  {
    timestamps: false,
  }
);

MessageSchema.pre('save', function(next) {
  if (!this.message && !this.imageUrl) {
    const error = new Error('Message or imageUrl is required.');
    next(error);
  } else {
    next();
  }
});

MessageSchema.index({ roomId: 1, timestamp: 1 });
MessageSchema.index({ receiver: 1, seen: 1 }); // Index for unread count queries

const Message = mongoose.models.Message || mongoose.model('Message', MessageSchema);

module.exports = Message;