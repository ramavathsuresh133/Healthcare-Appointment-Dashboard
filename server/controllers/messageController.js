// messageController.js - Chat and messaging functionality
import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";
import User from "../models/User.js";
import { uploadToCloudinary } from "../utils/cloudinary.js";
import { logger } from "../utils/logger.js";
import { io } from "../server.js";
import mongoose from 'mongoose';

/**
 * Create or get conversation
 * POST /api/messages/conversation
 */
export const createConversation = async (req, res) => {
  try {
    const { participantId } = req.body;
    const userId = req.userId || req.user.id;

    if (userId === participantId) {
      return res.status(400).json({
        success: false,
        message: "Cannot create conversation with yourself",
      });
    }

    const userOID = new mongoose.Types.ObjectId(userId);
    const participantOID = new mongoose.Types.ObjectId(participantId);

    // Check if conversation already exists
    let conversation = await Conversation.findOne({
      participants: { $all: [userOID, participantOID] },
    });

    if (conversation) {
      return res.status(200).json({
        success: true,
        message: "Conversation already exists",
        data: conversation,
      });
    }

    // Create new conversation
    conversation = new Conversation({
      participants: [userOID, participantOID],
    });

    await conversation.save();

    logger.info(`Conversation created: ${conversation._id}`);
    console.log('Conversation Created/Found:', conversation._id, 'Participants:', conversation.participants);

    res.status(201).json({
      success: true,
      message: "Conversation created successfully",
      data: conversation,
    });
  } catch (error) {
    logger.error(`Error creating conversation: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error creating conversation",
      error: error.message,
    });
  }
};

/**
 * Get all conversations for user
 * GET /api/messages/conversations
 */
export const getConversations = async (req, res) => {
  try {
    const userId = req.userId || req.user.id;
    const userOID = new mongoose.Types.ObjectId(userId);

    const conversations = await Conversation.find({
      participants: userOID,
    })
      .populate("participants", "name email avatar")
      .populate("lastMessage")
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: conversations.length,
      data: conversations,
    });
  } catch (error) {
    logger.error(`Error fetching conversations: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching conversations",
      error: error.message,
    });
  }
};

/**
 * Get messages for a conversation
 * GET /api/messages/conversation/:conversationId
 */
export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { limit = 50, skip = 0 } = req.query;

    const messages = await Message.find({ conversationId })
      .populate("senderId", "name avatar email")
      .sort({ createdAt: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit))
      .exec();

    const totalCount = await Message.countDocuments({ conversationId });

    res.status(200).json({
      success: true,
      count: messages.length,
      totalCount,
      data: messages.reverse(),
    });
  } catch (error) {
    logger.error(`Error fetching messages: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching messages",
      error: error.message,
    });
  }
};

/**
 * Send message
 * POST /api/messages
 */
export const sendMessage = async (req, res) => {
  try {
    const { conversationId, content } = req.body;
    const senderId = req.user.id;

    if (!conversationId || !content) {
      return res.status(400).json({
        success: false,
        message: "Conversation ID and content are required",
      });
    }

    // Verify conversation exists and user is participant
    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    if (!conversation.participants.includes(senderId)) {
      return res.status(403).json({
        success: false,
        message: "You are not part of this conversation",
      });
    }

    // Find receiverId (the other participant)
    const receiverId = conversation.participants.find(
      (p) => p.toString() !== senderId.toString()
    );

    if (!receiverId) {
      return res.status(400).json({
        success: false,
        message: "No receiver found in this conversation",
      });
    }

    // Create message
    const message = new Message({
      conversationId,
      senderId,
      receiverId,
      content,
      type: req.body.fileUrl ? 'attachment' : 'text',
      attachment: req.body.fileUrl ? {
        url: req.body.fileUrl,
        filename: req.body.fileName || 'Attachment',
        mimeType: req.body.fileType,
      } : undefined,
    });

    await message.save();

    // Update conversation
    conversation.lastMessage = message._id;
    await conversation.save();

    const populatedMessage = await Message.findById(message._id).populate(
      "senderId",
      "name avatar email"
    );

    logger.info(`Message sent: ${message._id}`);

    // Emit socket event
    io.to(conversationId).emit('receive_message', populatedMessage);

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: populatedMessage,
    });
  } catch (error) {
    logger.error(`Error sending message: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error sending message",
      error: error.message,
    });
  }
};

/**
 * Mark messages as read
 * PUT /api/messages/mark-read
 */
export const markMessagesAsRead = async (req, res) => {
  try {
    const { conversationId } = req.body;
    const userId = req.userId || req.user.id;

    const convOID = new mongoose.Types.ObjectId(conversationId);
    const userOID = new mongoose.Types.ObjectId(userId);

    const result = await Message.updateMany(
      { conversationId: convOID, senderId: { $ne: userOID }, isRead: false },
      { $set: { isRead: true } }
    );

    logger.info(`Messages marked as read for conversation ${conversationId}`);

    // Emit socket event
    io.to(conversationId).emit('messages_read', { conversationId, userId });

    res.status(200).json({
      success: true,
      message: "Messages marked as read",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    logger.error(`Error marking messages as read: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error marking messages as read",
      error: error.message,
    });
  }
};

/**
 * Upload file for message
 * POST /api/messages/upload
 */
export const uploadMessageFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file provided",
      });
    }

    const fileName = req.file.originalname;
    const fileType = req.file.mimetype;
    const path = `/uploads/${req.file.filename}`;

    res.status(200).json({
      success: true,
      message: "File uploaded successfully",
      data: {
        fileUrl: path,
        fileType,
        fileName,
      },
    });
  } catch (error) {
    logger.error(`Error uploading file: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error uploading file",
      error: error.message,
    });
  }
};

/**
 * Delete message
 * DELETE /api/messages/:id
 */
export const deleteMessage = async (req, res) => {
  try {
    const messageId = req.params.id;
    const userId = req.user.id;

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    // Check authorization
    if (message.senderId.toString() !== userId && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this message",
      });
    }

    await Message.findByIdAndDelete(messageId);

    logger.info(`Message ${messageId} deleted`);

    // Emit socket event to notify other party
    io.to(message.conversationId.toString()).emit('message_deleted', { 
      messageId, 
      conversationId: message.conversationId 
    });

    res.status(200).json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error) {
    logger.error(`Error deleting message: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error deleting message",
      error: error.message,
    });
  }
};

/**
 * Get unread message count
 * GET /api/messages/unread-count
 */
export const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;

    const conversations = await Conversation.find({
      participants: userId,
    });

    let totalUnread = 0;

    for (const conversation of conversations) {
      const unreadCount = await Message.countDocuments({
        conversationId: conversation._id,
        senderId: { $ne: userId },
        isRead: false,
      });
      totalUnread += unreadCount;
    }

    res.status(200).json({
      success: true,
      data: {
        totalUnread,
      },
    });
  } catch (error) {
    logger.error(`Error fetching unread count: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching unread count",
      error: error.message,
    });
  }
};

/**
 * Search messages
 * GET /api/messages/search
 */
export const searchMessages = async (req, res) => {
  try {
    const { query, conversationId } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    let filter = { content: { $regex: query, $options: "i" } };

    if (conversationId) {
      filter.conversationId = conversationId;
    }

    const messages = await Message.find(filter)
      .populate("senderId", "name avatar")
      .limit(20);

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    logger.error(`Error searching messages: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error searching messages",
      error: error.message,
    });
  }
};

/**
 * Delete entire conversation
 * DELETE /api/messages/conversation/:id
 */
export const deleteConversation = async (req, res) => {
  try {
    const conversationId = req.params.id;
    const userId = req.user.id;

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    // Check if user is a participant
    if (!conversation.participants.some(p => p.toString() === userId.toString()) && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this conversation",
      });
    }

    // Delete all messages in the conversation
    await Message.deleteMany({ conversationId });

    // Delete the conversation itself
    await Conversation.findByIdAndDelete(conversationId);

    logger.info(`Conversation ${conversationId} deleted by user ${userId}`);

    // Emit socket event to both parties
    io.to(conversationId).emit('conversation_deleted', { conversationId });

    res.status(200).json({
      success: true,
      message: "Conversation deleted successfully",
    });
  } catch (error) {
    logger.error(`Error deleting conversation: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error deleting conversation",
      error: error.message,
    });
  }
};
