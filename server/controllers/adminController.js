// adminController.js - Admin dashboard and management
import User from "../models/User.js";
import Appointment from "../models/Appointment.js";
import Payment from "../models/Payment.js";
import Review from "../models/Review.js";
import DoctorProfile from "../models/DoctorProfile.js";
import { logger } from "../utils/logger.js";

/**
 * Get admin dashboard stats
 * GET /api/admin/stats
 */
export const getDashboardStats = async (req, res) => {
  try {
    // Check if admin
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can access this",
      });
    }

    // Total users
    const totalUsers = await User.countDocuments();
    const totalDoctors = await User.countDocuments({ role: "doctor" });
    const totalPatients = await User.countDocuments({ role: "patient" });
    const verifiedDoctors = await User.countDocuments({
      role: "doctor",
      isVerified: true,
    });

    // Appointments stats
    const totalAppointments = await Appointment.countDocuments();
    const completedAppointments = await Appointment.countDocuments({
      status: "completed",
    });
    const upcomingAppointments = await Appointment.countDocuments({
      status: { $in: ["scheduled", "confirmed"] },
      date: { $gte: new Date() },
    });

    // Revenue stats
    const totalRevenue = await Payment.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const thisMonthRevenue = await Payment.aggregate([
      {
        $match: {
          status: "completed",
          completedAt: {
            $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    // Average rating
    const reviews = await Review.find();
    const avgRating =
      reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(
          1
        )
        : 0;

    const stats = {
      users: {
        total: totalUsers,
        doctors: totalDoctors,
        verifiedDoctors,
        patients: totalPatients,
      },
      appointments: {
        total: totalAppointments,
        completed: completedAppointments,
        upcoming: upcomingAppointments,
        completionRate:
          totalAppointments > 0
            ? ((completedAppointments / totalAppointments) * 100).toFixed(1)
            : 0,
      },
      revenue: {
        total: totalRevenue[0]?.total || 0,
        thisMonth: thisMonthRevenue[0]?.total || 0,
      },
      ratings: {
        averageRating: parseFloat(avgRating),
        totalReviews: reviews.length,
      },
    };

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.error(`Error fetching dashboard stats: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching stats",
      error: error.message,
    });
  }
};

/**
 * Get all users with filters
 * GET /api/admin/users
 */
export const getAllUsers = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can access this",
      });
    }

    const { role, isVerified, search } = req.query;

    let filter = {};

    if (role) filter.role = role;
    if (isVerified) filter.isVerified = isVerified === "true";
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(filter)
      .select("-password -refreshToken")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    logger.error(`Error fetching users: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching users",
      error: error.message,
    });
  }
};

/**
 * Verify doctor
 * PUT /api/admin/doctors/:id/verify
 */
export const verifyDoctor = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can perform this action",
      });
    }

    const doctor = await User.findByIdAndUpdate(
      req.params.id,
      { isVerified: true, verifiedAt: new Date() },
      { new: true }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    logger.info(`Doctor ${req.params.id} verified by admin`);

    res.status(200).json({
      success: true,
      message: "Doctor verified successfully",
      data: doctor,
    });
  } catch (error) {
    logger.error(`Error verifying doctor: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error verifying doctor",
      error: error.message,
    });
  }
};

/**
 * Reject doctor
 * PUT /api/admin/doctors/:id/reject
 */
export const rejectDoctor = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can perform this action",
      });
    }

    const { reason } = req.body;

    const doctor = await User.findByIdAndUpdate(
      req.params.id,
      { isVerified: false, rejectionReason: reason },
      { new: true }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    logger.info(`Doctor ${req.params.id} rejected by admin`);

    res.status(200).json({
      success: true,
      message: "Doctor rejected",
      data: doctor,
    });
  } catch (error) {
    logger.error(`Error rejecting doctor: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error rejecting doctor",
      error: error.message,
    });
  }
};

/**
 * Suspend user
 * PUT /api/admin/users/:id/suspend
 */
export const suspendUser = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can perform this action",
      });
    }

    const { reason, duration } = req.body;

    const suspendUntil = new Date();
    suspendUntil.setDate(suspendUntil.getDate() + parseInt(duration || 7));

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isSuspended: true, suspendedUntil: suspendUntil, suspensionReason: reason },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    logger.info(`User ${req.params.id} suspended by admin`);

    res.status(200).json({
      success: true,
      message: "User suspended successfully",
      data: user,
    });
  } catch (error) {
    logger.error(`Error suspending user: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error suspending user",
      error: error.message,
    });
  }
};

/**
 * Unsuspend user
 * PUT /api/admin/users/:id/unsuspend
 */
export const unsuspendUser = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can perform this action",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isSuspended: false, suspendedUntil: null, suspensionReason: null },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    logger.info(`User ${req.params.id} unsuspended by admin`);

    res.status(200).json({
      success: true,
      message: "User unsuspended successfully",
      data: user,
    });
  } catch (error) {
    logger.error(`Error unsuspending user: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error unsuspending user",
      error: error.message,
    });
  }
};

/**
 * Get appointment analytics
 * GET /api/admin/analytics/appointments
 */
export const getAppointmentAnalytics = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can access this",
      });
    }

    // Appointments by status
    const byStatus = await Appointment.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    // Appointments per day (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const perDay = await Appointment.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Top doctors by appointments
    const topDoctors = await Appointment.aggregate([
      { $group: { _id: "$doctorId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "doctor",
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        byStatus,
        perDay,
        topDoctors,
      },
    });
  } catch (error) {
    logger.error(`Error fetching appointment analytics: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching analytics",
      error: error.message,
    });
  }
};

/**
 * Get revenue analytics
 * GET /api/admin/analytics/revenue
 */
export const getRevenueAnalytics = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can access this",
      });
    }

    // Revenue per month (last 12 months)
    const last12Months = await Payment.aggregate([
      { $match: { status: "completed" } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m", date: "$completedAt" },
          },
          amount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 12 },
    ]);

    // Payment method breakdown
    const byMethod = await Payment.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: "$paymentMethod", total: { $sum: "$amount" } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        monthlyRevenue: last12Months.reverse(),
        byMethod,
      },
    });
  } catch (error) {
    logger.error(`Error fetching revenue analytics: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching analytics",
      error: error.message,
    });
  }
};

/**
 * Delete user
 * DELETE /api/admin/users/:id
 */
export const deleteUser = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can perform this action",
      });
    }

    await User.findByIdAndDelete(req.params.id);

    logger.info(`User ${req.params.id} deleted by admin`);

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    logger.error(`Error deleting user: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error deleting user",
      error: error.message,
    });
  }
};
