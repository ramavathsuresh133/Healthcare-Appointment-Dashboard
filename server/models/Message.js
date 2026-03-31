import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.ObjectId,
      ref: 'Conversation',
      required: true,
    },
    senderId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    receiverId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      required: [true, 'Please provide message content'],
    },
    type: {
      type: String,
      enum: ['text', 'image', 'file', 'attachment'],
      default: 'text',
    },
    attachment: {
      url: String,
      filename: String,
      size: Number,
      mimeType: String,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: Date,
    deletedBy: [mongoose.Schema.ObjectId],
    editedAt: Date,
  },
  { timestamps: true }
);

messageSchema.index({ conversationId: 1, createdAt: -1 });
messageSchema.index({ senderId: 1 });
messageSchema.index({ receiverId: 1 });

const Message = mongoose.model('Message', messageSchema);
export default Message;
