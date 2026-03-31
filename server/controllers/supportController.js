import SupportTicket from "../models/SupportTicket.js";
import { logger } from "../utils/logger.js";

/**
 * Create a support ticket
 * POST /api/support/tickets
 */
export const createTicket = async (req, res) => {
  try {
    const { subject, message, type, priority } = req.body;
    const userId = req.user.id;

    if (!subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Subject and message are required",
      });
    }

    const ticket = await SupportTicket.create({
      userId,
      subject,
      message,
      type: type || 'general',
      priority: priority || 'medium',
    });

    logger.info(`Support ticket ${ticket._id} created by user ${userId}`);

    res.status(201).json({
      success: true,
      message: "Support ticket created successfully",
      data: ticket,
    });
  } catch (error) {
    logger.error(`Error creating support ticket: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error creating ticket",
      error: error.message,
    });
  }
};

/**
 * Get all support tickets (Admin only)
 * GET /api/support/tickets
 */
export const getAllTickets = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: "Only admins can access all tickets",
      });
    }

    const tickets = await SupportTicket.find()
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tickets.length,
      data: tickets,
    });
  } catch (error) {
    logger.error(`Error fetching tickets: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching tickets",
      error: error.message,
    });
  }
};

/**
 * Get user's tickets
 * GET /api/support/my-tickets
 */
export const getMyTickets = async (req, res) => {
  try {
    const userId = req.user.id;
    const tickets = await SupportTicket.find({ userId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tickets.length,
      data: tickets,
    });
  } catch (error) {
    logger.error(`Error fetching user tickets: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching tickets",
      error: error.message,
    });
  }
};
