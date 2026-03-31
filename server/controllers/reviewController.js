// reviewController.js - Doctor reviews and ratings
import Review from "../models/Review.js";
import Appointment from "../models/Appointment.js";
import DoctorProfile from "../models/DoctorProfile.js";
import Notification from "../models/Notification.js";
import { logger } from "../utils/logger.js";

/**
 * Create review
 * POST /api/reviews
 */
export const createReview = async (req, res) => {
  try {
    const { doctorId, appointmentId, rating, comment } = req.body;
    const patientId = req.user.id;

    // Validate inputs
    if (!doctorId || !appointmentId || !rating) {
      return res.status(400).json({
        success: false,
        message: "Doctor ID, appointment ID, and rating are required",
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    // Verify appointment
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment || appointment.patientId.toString() !== patientId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to review this appointment",
      });
    }

    // Check if already reviewed
    const existingReview = await Review.findOne({ appointmentId });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this appointment",
      });
    }

    // Create review
    const review = new Review({
      doctorId,
      patientId,
      appointmentId,
      rating,
      comment,
    });

    await review.save();

    // Update doctor's average rating
    const allReviews = await Review.find({ doctorId });
    const avgRating =
      allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await DoctorProfile.findOneAndUpdate(
      { userId: doctorId },
      { averageRating: avgRating.toFixed(1) }
    );

    // Create notification for doctor
    const notification = new Notification({
      userId: doctorId,
      type: "new_review",
      title: "New Review",
      message: `You received a ${rating}-star review`,
      relatedId: review._id,
      relatedModel: "Review",
    });
    await notification.save();

    logger.info(`Review created: ${review._id}`);

    res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      data: review,
    });
  } catch (error) {
    logger.error(`Error creating review: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error creating review",
      error: error.message,
    });
  }
};

/**
 * Get reviews for doctor
 * GET /api/reviews/doctor/:doctorId
 */
export const getDoctorReviews = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { rating, sortBy = "recent" } = req.query;

    let filter = { doctorId };

    if (rating) {
      filter.rating = parseInt(rating);
    }

    let sort = { createdAt: -1 };

    if (sortBy === "rating") {
      sort = { rating: -1 };
    } else if (sortBy === "helpful") {
      sort = { helpful: -1 };
    }

    const reviews = await Review.find(filter)
      .populate("patientId", "name avatar")
      .sort(sort);

    // Calculate statistics
    const stats = {
      totalReviews: reviews.length,
      averageRating:
        reviews.length > 0
          ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(
            1
          )
          : 0,
      ratingDistribution: {
        5: reviews.filter((r) => r.rating === 5).length,
        4: reviews.filter((r) => r.rating === 4).length,
        3: reviews.filter((r) => r.rating === 3).length,
        2: reviews.filter((r) => r.rating === 2).length,
        1: reviews.filter((r) => r.rating === 1).length,
      },
    };

    res.status(200).json({
      success: true,
      count: reviews.length,
      stats,
      data: reviews,
    });
  } catch (error) {
    logger.error(`Error fetching reviews: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching reviews",
      error: error.message,
    });
  }
};

/**
 * Get review by ID
 * GET /api/reviews/:id
 */
export const getReviewById = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate("doctorId", "name email avatar")
      .populate("patientId", "name email avatar");

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    res.status(200).json({
      success: true,
      data: review,
    });
  } catch (error) {
    logger.error(`Error fetching review: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching review",
      error: error.message,
    });
  }
};

/**
 * Update review
 * PUT /api/reviews/:id
 */
export const updateReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    // Check authorization
    if (review.patientId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this review",
      });
    }

    // Validate rating
    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (rating) review.rating = rating;
    if (comment) review.comment = comment;

    await review.save();

    // Recalculate doctor's average rating
    const allReviews = await Review.find({ doctorId: review.doctorId });
    const avgRating =
      allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await DoctorProfile.findOneAndUpdate(
      { userId: review.doctorId },
      { averageRating: avgRating.toFixed(1) }
    );

    logger.info(`Review ${req.params.id} updated`);

    res.status(200).json({
      success: true,
      message: "Review updated successfully",
      data: review,
    });
  } catch (error) {
    logger.error(`Error updating review: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error updating review",
      error: error.message,
    });
  }
};

/**
 * Delete review
 * DELETE /api/reviews/:id
 */
export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    // Check authorization
    if (
      review.patientId.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this review",
      });
    }

    const doctorId = review.doctorId;

    await Review.findByIdAndDelete(req.params.id);

    // Recalculate doctor's average rating
    const allReviews = await Review.find({ doctorId });
    const avgRating =
      allReviews.length > 0
        ? (allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length).toFixed(
          1
        )
        : 0;

    await DoctorProfile.findOneAndUpdate(
      { userId: doctorId },
      { averageRating: avgRating }
    );

    logger.info(`Review ${req.params.id} deleted`);

    res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    logger.error(`Error deleting review: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error deleting review",
      error: error.message,
    });
  }
};

/**
 * Mark review as helpful
 * PUT /api/reviews/:id/helpful
 */
export const markAsHelpful = async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { $inc: { helpful: 1 } },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    logger.info(`Review ${req.params.id} marked as helpful`);

    res.status(200).json({
      success: true,
      message: "Review marked as helpful",
      data: review,
    });
  } catch (error) {
    logger.error(`Error marking review as helpful: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error marking review as helpful",
      error: error.message,
    });
  }
};

/**
 * Get my reviews
 * GET /api/reviews/my-reviews
 */
export const getMyReviews = async (req, res) => {
  try {
    const patientId = req.user.id;

    const reviews = await Review.find({ patientId })
      .populate("doctorId", "name email specialization avatar")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    logger.error(`Error fetching my reviews: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching reviews",
      error: error.message,
    });
  }
};
