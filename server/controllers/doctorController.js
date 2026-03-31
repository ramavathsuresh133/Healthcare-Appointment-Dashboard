// doctorController.js - Doctor profile and availability management
import User from "../models/User.js";
import DoctorProfile from "../models/DoctorProfile.js";
import Appointment from "../models/Appointment.js";
import Review from "../models/Review.js";
import Prescription from "../models/Prescription.js";
import PatientProfile from "../models/PatientProfile.js";
import Withdrawal from "../models/Withdrawal.js";
import Payment from "../models/Payment.js";
import { uploadToCloudinary } from "../utils/cloudinary.js";
import { logger } from "../utils/logger.js";

/**
 * Upload avatar (base64 image → stored directly in User.avatar)
 * POST /api/doctors/avatar
 */
export const uploadAvatar = async (req, res) => {
  try {
    const { avatar } = req.body;
    if (!avatar) {
      return res.status(400).json({ success: false, message: "No image provided" });
    }
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatar },
      { new: true }
    ).select("-password -refreshToken");

    logger.info(`Avatar updated for user ${req.user.id}`);
    res.status(200).json({ success: true, message: "Avatar updated", data: user });
  } catch (error) {
    logger.error(`Error uploading avatar: ${error.message}`);
    res.status(500).json({ success: false, message: "Error uploading avatar" });
  }
};

/**
 * Get all doctors with filters
 * GET /api/doctors
 */
export const getAllDoctors = async (req, res) => {
  try {
    const { specialization, experience, rating } = req.query;

    // Show all doctors (isVerified can be used for premium badge but not as a blocker)
    let filter = { role: "doctor" };

    const doctors = await User.find(filter)
      .populate("doctorProfile")
      .select("-password -refreshToken");

    let filteredDoctors = doctors;

    // Filter by specialization
    if (specialization) {
      filteredDoctors = filteredDoctors.filter((doc) =>
        doc.doctorProfile?.specialization
          ?.toLowerCase()
          .includes(specialization.toLowerCase())
      );
    }

    // Filter by experience
    if (experience) {
      filteredDoctors = filteredDoctors.filter(
        (doc) => (doc.doctorProfile?.yearsOfExperience || 0) >= parseInt(experience)
      );
    }

    // Filter by rating
    if (rating) {
      filteredDoctors = filteredDoctors.filter(
        (doc) => (doc.doctorProfile?.rating || 0) >= parseFloat(rating)
      );
    }

    res.status(200).json({
      success: true,
      count: filteredDoctors.length,
      data: filteredDoctors,
    });
  } catch (error) {
    logger.error(`Error fetching doctors: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching doctors",
      error: error.message,
    });
  }
};

/**
 * Get doctor by ID
 * GET /api/doctors/:id
 */
export const getDoctorById = async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id)
      .populate("doctorProfile")
      .select("-password -refreshToken");

    if (!doctor || doctor.role !== "doctor") {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    logger.error(`Error fetching doctor: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching doctor",
      error: error.message,
    });
  }
};

/**
 * Update doctor profile
 * PUT /api/doctors/profile
 */
export const updateDoctorProfile = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { specialization, yearsOfExperience, bio, qualifications, consultationFee, bankDetails } = req.body;

    let doctorProfile = await DoctorProfile.findOne({ userId: doctorId });

    if (!doctorProfile) {
      doctorProfile = new DoctorProfile({ userId: doctorId });
    }

    // Update fields
    if (specialization) doctorProfile.specialization = specialization;
    if (yearsOfExperience !== undefined && yearsOfExperience !== null) doctorProfile.yearsOfExperience = yearsOfExperience;
    if (bio) doctorProfile.biodata = bio;
    if (qualifications) doctorProfile.qualifications = qualifications;
    if (consultationFee !== undefined && consultationFee !== null) doctorProfile.consultationFee = consultationFee;
    if (bankDetails) doctorProfile.bankDetails = bankDetails;

    await doctorProfile.save();

    logger.info(`Doctor profile ${doctorId} updated`);

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: doctorProfile,
    });
  } catch (error) {
    logger.error(`Error updating doctor profile: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error updating profile",
      error: error.message,
    });
  }
};

/**
 * Update available time slots
 * PUT /api/doctors/slots
 */
export const updateAvailableSlots = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { availableSlots } = req.body;

    if (!availableSlots || !Array.isArray(availableSlots)) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid available slots",
      });
    }

    let doctorProfile = await DoctorProfile.findOne({ userId: doctorId });

    if (!doctorProfile) {
      doctorProfile = new DoctorProfile({ userId: doctorId });
    }

    doctorProfile.availableSlots = availableSlots;
    await doctorProfile.save();

    logger.info(`Doctor ${doctorId} slots updated`);

    res.status(200).json({
      success: true,
      message: "Available slots updated",
      data: doctorProfile,
    });
  } catch (error) {
    logger.error(`Error updating slots: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error updating slots",
      error: error.message,
    });
  }
};

/**
 * Get doctor statistics
 * GET /api/doctors/stats
 */
export const getDoctorStats = async (req, res) => {
  try {
    const doctorId = req.user.id;

    // Total appointments
    const totalAppointments = await Appointment.countDocuments({
      doctorId,
    });

    // Completed appointments
    const completedAppointments = await Appointment.countDocuments({
      doctorId,
      status: "completed",
    });

    // Upcoming appointments
    const upcomingAppointments = await Appointment.countDocuments({
      doctorId,
      status: { $in: ["scheduled", "confirmed"] },
      date: { $gte: new Date() },
    });

    // Get reviews and rating
    const reviews = await Review.find({ doctorId });
    const averageRating =
      reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(
          1
        )
        : 0;

    const stats = {
      totalAppointments,
      completedAppointments,
      upcomingAppointments,
      totalReviews: reviews.length,
      averageRating: parseFloat(averageRating),
      patientsSeen: await Appointment.distinct("patientId", {
        doctorId,
        status: "completed",
      }).then((p) => p.length),
    };

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.error(`Error fetching doctor stats: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching stats",
      error: error.message,
    });
  }
};

/**
 * Get doctor reviews
 * GET /api/doctors/:id/reviews
 */
export const getDoctorReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ doctorId: req.params.id })
      .populate("patientId", "name avatar")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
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
 * Get doctor patients
 * GET /api/doctors/patients
 */
export const getDoctorPatients = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get all completed appointments to find unique patients
    // Note: In a real large-scale app, we might want a separate DoctorPatient map or similar structure
    const allAppointments = await Appointment.find({
      doctorId,
      status: "completed",
    })
      .populate("patientId", "name email phone avatar")
      .select("patientId");

    // Get unique patients
    const uniquePatientsMap = new Map();
    allAppointments.forEach((apt) => {
      if (apt.patientId && !uniquePatientsMap.has(apt.patientId._id.toString())) {
        uniquePatientsMap.set(apt.patientId._id.toString(), apt.patientId);
      }
    });

    const uniquePatients = Array.from(uniquePatientsMap.values());
    const total = uniquePatients.length;

    // Apply manual pagination since we're deriving unique patients in memory
    // (Alternative: aggregate pipeline if DB size is very large)
    const paginatedPatients = uniquePatients.slice(skip, skip + limit);

    res.status(200).json({
      success: true,
      count: paginatedPatients.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: paginatedPatients,
    });
  } catch (error) {
    logger.error(`Error fetching patients: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching patients",
      error: error.message,
    });
  }
};

/**
 * Get clinical records for a specific patient (Doctor perspective)
 * GET /api/doctors/patients/:id/history
 */
export const getPatientHistory = async (req, res) => {
  try {
    const patientId = req.params.id;
    const doctorId = req.user.id; // Could be used to verify doctor-patient relationship

    // Verify relation (at least one completed appointment)
    const relationship = await Appointment.findOne({
      doctorId,
      patientId,
      status: "completed"
    });

    if (!relationship) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this patient's history"
      });
    }

    const patientProfile = await PatientProfile.findOne({ userId: patientId })
      .populate("userId", "name email avatar");

    if (!patientProfile) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found"
      });
    }

    res.status(200).json({
      success: true,
      data: patientProfile
    });
  } catch (error) {
    logger.error(`Error fetching patient history: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching patient history",
      error: error.message
    });
  }
};

/**
 * Get doctor earnings
 * GET /api/doctors/earnings
 */
export const getDoctorEarnings = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { month } = req.query;

    let filter = { doctorId, status: "completed" };

    if (month) {
      const date = new Date(month);
      const nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 1);
      filter.date = { $gte: date, $lt: nextMonth };
    }

    const appointments = await Appointment.find(filter).populate(
      "doctorId",
      "doctorProfile"
    );

    const totalEarnings = appointments.reduce(
      (sum, apt) => sum + (apt.consultationFee || 0),
      0
    );

    // Calculate total withdrawn
    const withdrawals = await Withdrawal.find({ doctorId, status: { $ne: 'failed' } });
    const totalWithdrawn = withdrawals.reduce((sum, w) => sum + w.amount, 0);

    // Platform takes 15% fee
    const withdrawable = (totalEarnings * 0.85) - totalWithdrawn;

    res.status(200).json({
      success: true,
      data: {
        totalAppointments: appointments.length,
        totalEarnings,
        totalWithdrawn,
        withdrawable: withdrawable > 0 ? withdrawable.toFixed(2) : 0,
        averagePerAppointment:
          appointments.length > 0
            ? (totalEarnings / appointments.length).toFixed(2)
            : 0,
      },
    });
  } catch (error) {
    logger.error(`Error fetching earnings: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching earnings",
      error: error.message,
    });
  }
};

/**
 * Get doctor insights
 * GET /api/doctors/insights
 */
export const getDoctorInsights = async (req, res) => {
  try {
    const doctorId = req.user.id;

    const appointments = await Appointment.find({ doctorId, status: "completed" });
    const totalPatients = await Appointment.distinct("patientId", { doctorId });

    // Calculate retention (patients with >1 appointment)
    const patientCounts = {};
    const allApts = await Appointment.find({ doctorId });
    allApts.forEach(apt => {
      patientCounts[apt.patientId] = (patientCounts[apt.patientId] || 0) + 1;
    });

    const repeatPatients = Object.values(patientCounts).filter(count => count > 1).length;
    const retentionRate = totalPatients.length > 0
      ? ((repeatPatients / totalPatients.length) * 100).toFixed(1)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        retentionRate: `${retentionRate}%`,
        patientGrowth: "+12% this month", // Mocked for now
        avgConsultationTime: "18 mins", // Mocked
      }
    });
  } catch (error) {
    logger.error(`Error fetching doctor insights: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching insights",
    });
  }
};

/**
 * Get pending tasks for doctor
 * GET /api/doctors/pending-tasks
 */
export const getPendingTasks = async (req, res) => {
  try {
    const doctorId = req.user.id;

    // Find completed appointments without prescriptions
    const completedApts = await Appointment.find({
      doctorId,
      status: "completed"
    }).select("_id");

    const aptIds = completedApts.map(a => a._id);
    const prescriptions = await Prescription.find({
      appointmentId: { $in: aptIds }
    }).select("appointmentId");

    const presAptIds = prescriptions.map(p => p.appointmentId.toString());
    const pendingPrescriptions = completedApts.filter(a => !presAptIds.includes(a._id.toString())).length;

    res.status(200).json({
      success: true,
      data: {
        pendingPrescriptions,
        pendingReports: 2, // Mocked
        unreadMessages: 5, // Mocked
      }
    });
  } catch (error) {
    logger.error(`Error fetching pending tasks: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching pending tasks",
    });
  }
};

/**
 * Add patient medical record
 * POST /api/doctors/add-record
 */
export const addPatientRecord = async (req, res) => {
  try {
    const { patientId, condition, diagnosis, treatment, date } = req.body;

    if (!patientId) {
      return res.status(400).json({ success: false, message: "Patient ID is required" });
    }

    if (!condition) {
      return res.status(400).json({ success: false, message: "Condition/Title is required" });
    }

    if (!diagnosis) {
      return res.status(400).json({ success: false, message: "Diagnosis/Assessment is required" });
    }

    let patientProfile = await PatientProfile.findOne({ userId: patientId });

    // If profile doesn't exist, create one
    if (!patientProfile) {
      logger.info(`Creating new patient profile for user ${patientId}`);
      patientProfile = new PatientProfile({ 
        userId: patientId,
        medicalHistory: [] 
      });
    }

    // Add record to history
    const newRecord = {
      condition,
      diagnosis,
      treatment: treatment || "N/A",
      date: date || new Date(),
    };

    patientProfile.medicalHistory.push(newRecord);

    await patientProfile.save();
    
    logger.info(`Medical record added for patient ${patientId} by doctor ${req.user?._id}`);

    res.status(201).json({
      success: true,
      message: "Medical record saved successfully",
      data: patientProfile.medicalHistory[patientProfile.medicalHistory.length - 1]
    });
  } catch (error) {
    logger.error(`Error adding patient record: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Server error while saving medical record",
      error: error.message
    });
  }
};

/**
 * Request withdrawal
 * POST /api/doctors/withdraw
 */
export const requestWithdrawal = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { amount, bankDetails } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid amount",
      });
    }

    // Check available balance
    const appointments = await Appointment.find({ doctorId, status: "completed" });
    const totalEarnings = appointments.reduce((sum, apt) => sum + (apt.consultationFee || 0), 0);
    const withdrawals = await Withdrawal.find({ doctorId, status: { $ne: 'failed' } });
    const totalWithdrawn = withdrawals.reduce((sum, w) => sum + w.amount, 0);
    const withdrawable = (totalEarnings * 0.85) - totalWithdrawn;

    if (amount > withdrawable) {
      return res.status(400).json({
        success: false,
        message: "Insufficient balance for this withdrawal",
      });
    }

    const withdrawal = await Withdrawal.create({
      doctorId,
      amount,
      bankDetails
    });

    res.status(201).json({
      success: true,
      message: "Withdrawal request submitted successfully",
      data: withdrawal,
    });
  } catch (error) {
    logger.error(`Error requesting withdrawal: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error requesting withdrawal",
      error: error.message,
    });
  }
};

/**
 * Get earnings statement
 * GET /api/doctors/statement
 */
export const getEarningsStatement = async (req, res) => {
  try {
    const doctorId = req.user.id;

    // Get all completed appointments (income)
    const appointments = await Appointment.find({ doctorId, status: "completed" })
      .populate("patientId", "name email")
      .sort({ date: -1 });

    const income = appointments.map(apt => ({
      _id: apt._id,
      type: 'income',
      amount: apt.consultationFee || 0,
      status: 'completed',
      date: apt.date,
      description: `Consultation fee - ${apt.patientId?.name || 'Patient'}`,
      metadata: { patientName: apt.patientId?.name }
    }));

    // Get all withdrawals (payouts)
    const withdrawals = await Withdrawal.find({ doctorId }).sort({ createdAt: -1 });
    const payouts = withdrawals.map(w => ({
      _id: w._id,
      type: 'withdrawal',
      amount: w.amount,
      status: w.status,
      date: w.createdAt,
      description: `Payout to ${w.bankDetails?.bankName || 'bank account'}`,
      metadata: { bankName: w.bankDetails?.bankName }
    }));

    // Combine and sort
    const statement = [...income, ...payouts].sort((a, b) => new Date(b.date) - new Date(a.date));

    res.status(200).json({
      success: true,
      data: statement,
    });
  } catch (error) {
    logger.error(`Error fetching statement: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching statement",
      error: error.message,
    });
  }
};
