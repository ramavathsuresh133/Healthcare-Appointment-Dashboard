// paymentController.js - Payment processing and Stripe integration
import Payment from "../models/Payment.js";
import Appointment from "../models/Appointment.js";
import Notification from "../models/Notification.js";
import Stripe from "stripe";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
import { logger } from "../utils/logger.js";

/**
 * Create payment intent
 * POST /api/payments/create-intent
 */
export const createPaymentIntent = async (req, res) => {
  try {
    const { appointmentId, amount } = req.body;
    const userId = req.user.id;

    if (!appointmentId || !amount) {
      return res.status(400).json({
        success: false,
        message: "Appointment ID and amount are required",
      });
    }

    // Verify appointment
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (appointment.patientId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to pay for this appointment",
      });
    }

    // Create payment intent with Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: "usd",
      metadata: {
        appointmentId: appointmentId,
        userId: userId,
      },
      description: `Payment for appointment ${appointmentId}`,
    });

    // Create payment record
    const payment = new Payment({
      appointmentId,
      userId,
      amount,
      stripePaymentIntentId: paymentIntent.id,
      status: "pending",
      paymentMethod: "card",
    });

    await payment.save();

    logger.info(`Payment intent created: ${paymentIntent.id}`);

    res.status(200).json({
      success: true,
      message: "Payment intent created",
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentId: payment._id,
      },
    });
  } catch (error) {
    logger.error(`Error creating payment intent: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error creating payment",
      error: error.message,
    });
  }
};

/**
 * Confirm payment
 * POST /api/payments/confirm
 */
export const confirmPayment = async (req, res) => {
  try {
    const { paymentIntentId } = req.body;

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(
      paymentIntentId
    );

    if (paymentIntent.status !== "succeeded") {
      return res.status(400).json({
        success: false,
        message: "Payment not completed",
      });
    }

    // Update payment record
    const payment = await Payment.findOneAndUpdate(
      { stripePaymentIntentId: paymentIntentId },
      { status: "completed", completedAt: new Date() },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found",
      });
    }

    // Update appointment status
    const appointment = await Appointment.findByIdAndUpdate(
      payment.appointmentId,
      { isPaid: true },
      { new: true }
    );

    // Create notification
    const notification = new Notification({
      userId: payment.userId,
      type: "payment_completed",
      title: "Payment Successful",
      message: "Your appointment payment has been processed",
      relatedId: payment._id,
      relatedModel: "Payment",
    });
    await notification.save();

    logger.info(`Payment confirmed: ${paymentIntentId}`);

    res.status(200).json({
      success: true,
      message: "Payment confirmed successfully",
      data: payment,
    });
  } catch (error) {
    logger.error(`Error confirming payment: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error confirming payment",
      error: error.message,
    });
  }
};

/**
 * Get payment history
 * GET /api/payments
 */
export const getPayments = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    let filter = { userId };

    if (status) {
      filter.status = status;
    }

    const payments = await Payment.find(filter)
      .populate("appointmentId", "date doctorId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments,
    });
  } catch (error) {
    logger.error(`Error fetching payments: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching payments",
      error: error.message,
    });
  }
};

/**
 * Get payment by ID
 * GET /api/payments/:id
 */
export const getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id).populate(
      "appointmentId"
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    // Check authorization
    if (
      payment.userId.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this payment",
      });
    }

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    logger.error(`Error fetching payment: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching payment",
      error: error.message,
    });
  }
};

/**
 * Process refund
 * POST /api/payments/:id/refund
 */
export const refundPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    // Check authorization
    if (
      payment.userId.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to refund this payment",
      });
    }

    // Process refund with Stripe
    const refund = await stripe.refunds.create({
      payment_intent: payment.stripePaymentIntentId,
      reason: "requested_by_customer",
    });

    // Update payment record
    payment.status = "refunded";
    payment.refundedAt = new Date();
    payment.refundId = refund.id;
    await payment.save();

    // Update appointment
    const appointment = await Appointment.findByIdAndUpdate(
      payment.appointmentId,
      { isPaid: false },
      { new: true }
    );

    // Create notification
    const notification = new Notification({
      userId: payment.userId,
      type: "refund_processed",
      title: "Refund Processed",
      message: "Your refund has been processed successfully",
      relatedId: payment._id,
      relatedModel: "Payment",
    });
    await notification.save();

    logger.info(`Payment refunded: ${req.params.id}`);

    res.status(200).json({
      success: true,
      message: "Refund processed successfully",
      data: payment,
    });
  } catch (error) {
    logger.error(`Error refunding payment: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error processing refund",
      error: error.message,
    });
  }
};

/**
 * Webhook for Stripe events
 * POST /api/payments/webhook
 */
export const handleStripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case "payment_intent.succeeded":
        const paymentIntent = event.data.object;
        await Payment.findOneAndUpdate(
          { stripePaymentIntentId: paymentIntent.id },
          { status: "completed", completedAt: new Date() }
        );
        logger.info(`Payment succeeded: ${paymentIntent.id}`);
        break;

      case "payment_intent.payment_failed":
        const failedIntent = event.data.object;
        await Payment.findOneAndUpdate(
          { stripePaymentIntentId: failedIntent.id },
          { status: "failed" }
        );
        logger.warn(`Payment failed: ${failedIntent.id}`);
        break;

      case "charge.refunded":
        const refundedCharge = event.data.object;
        await Payment.findOneAndUpdate(
          { stripePaymentIntentId: refundedCharge.payment_intent },
          { status: "refunded", refundedAt: new Date() }
        );
        logger.info(`Payment refunded: ${refundedCharge.id}`);
        break;

      default:
        logger.info(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    logger.error(`Error processing webhook: ${error.message}`);
    res.status(500).json({ success: false, message: "Webhook processing error" });
  }
};

/**
 * Get revenue stats
 * GET /api/payments/stats
 */
export const getRevenueStats = async (req, res) => {
  try {
    // Only admin can access
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can access this",
      });
    }

    const totalRevenue = await Payment.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const paymentsByMonth = await Payment.aggregate([
      { $match: { status: "completed" } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$completedAt" } },
          amount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 12 },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalRevenue: totalRevenue[0]?.total || 0,
        paymentsByMonth,
      },
    });
  } catch (error) {
    logger.error(`Error fetching revenue stats: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching stats",
      error: error.message,
    });
  }
};
