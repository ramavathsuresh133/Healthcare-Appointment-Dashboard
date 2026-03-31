// patientController.js - Patient profile and health management
import User from "../models/User.js";
import PatientProfile from "../models/PatientProfile.js";
import Appointment from "../models/Appointment.js";
import { uploadToCloudinary } from "../utils/cloudinary.js";
import { logger } from "../utils/logger.js";

/**
 * Get patient profile
 * GET /api/patients/profile
 */
export const getPatientProfile = async (req, res) => {
  try {
    const patientId = req.user.id;

    const patient = await User.findById(patientId)
      .populate("patientProfile")
      .select("-password -refreshToken");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    res.status(200).json({
      success: true,
      data: patient,
    });
  } catch (error) {
    logger.error(`Error fetching patient profile: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching profile",
      error: error.message,
    });
  }
};

/**
 * Update patient profile
 * PUT /api/patients/profile
 */
export const updatePatientProfile = async (req, res) => {
  try {
    const patientId = req.user.id;
    const { dateOfBirth, gender, bloodType, emergencyContact, weight, height } = req.body;

    let patientProfile = await PatientProfile.findOne({ userId: patientId });

    if (!patientProfile) {
      patientProfile = new PatientProfile({ userId: patientId });
    }

    if (dateOfBirth) patientProfile.dateOfBirth = dateOfBirth;
    if (gender) patientProfile.gender = gender;
    if (bloodType) patientProfile.bloodType = bloodType;
    if (emergencyContact) patientProfile.emergencyContact = emergencyContact;
    if (weight) patientProfile.weight = weight;
    if (height) patientProfile.height = height;

    await patientProfile.save();

    logger.info(`Patient profile ${patientId} updated`);

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: patientProfile,
    });
  } catch (error) {
    logger.error(`Error updating patient profile: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error updating profile",
      error: error.message,
    });
  }
};

/**
 * Add medical history
 * POST /api/patients/medical-history
 */
export const addMedicalHistory = async (req, res) => {
  try {
    const patientId = req.user.id;
    const { condition, diagnosis, treatment, startDate, endDate } = req.body;

    if (!condition) {
      return res.status(400).json({
        success: false,
        message: "Condition is required",
      });
    }

    let patientProfile = await PatientProfile.findOne({ userId: patientId });

    if (!patientProfile) {
      patientProfile = new PatientProfile({ userId: patientId });
    }

    patientProfile.medicalHistory.push({
      condition,
      diagnosis,
      treatment,
      startDate,
      endDate,
    });

    await patientProfile.save();

    logger.info(`Medical history added for patient ${patientId}`);

    res.status(201).json({
      success: true,
      message: "Medical history added successfully",
      data: patientProfile,
    });
  } catch (error) {
    logger.error(`Error adding medical history: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error adding medical history",
      error: error.message,
    });
  }
};

/**
 * Add allergy
 * POST /api/patients/allergies
 */
export const addAllergy = async (req, res) => {
  try {
    const patientId = req.user.id;
    const { allergen, severity, reaction } = req.body;

    if (!allergen) {
      return res.status(400).json({
        success: false,
        message: "Allergen is required",
      });
    }

    let patientProfile = await PatientProfile.findOne({ userId: patientId });

    if (!patientProfile) {
      patientProfile = new PatientProfile({ userId: patientId });
    }

    patientProfile.allergies.push({
      allergen,
      severity: severity || "moderate",
      reaction,
    });

    await patientProfile.save();

    logger.info(`Allergy added for patient ${patientId}`);

    res.status(201).json({
      success: true,
      message: "Allergy added successfully",
      data: patientProfile,
    });
  } catch (error) {
    logger.error(`Error adding allergy: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error adding allergy",
      error: error.message,
    });
  }
};

/**
 * Get health dashboard data
 * GET /api/patients/dashboard
 */
export const getHealthDashboard = async (req, res) => {
  try {
    const patientId = req.user.id;

    // Get upcoming appointments
    const upcomingAppointments = await Appointment.find({
      patientId,
      status: { $in: ["scheduled", "confirmed"] },
      date: { $gte: new Date() },
    })
      .populate("doctorId", "name specialization avatar")
      .limit(5);

    // Get recent appointments
    const recentAppointments = await Appointment.find({
      patientId,
      status: "completed",
    })
      .populate("doctorId", "name specialization avatar")
      .sort({ date: -1 })
      .limit(5);

    // Get patient profile
    const patientProfile = await PatientProfile.findOne({ userId: patientId });

    const dashboardData = {
      upcomingAppointments,
      recentAppointments,
      medicalHistory: patientProfile?.medicalHistory || [],
      allergies: patientProfile?.allergies || [],
      bloodType: patientProfile?.bloodType,
      totalAppointments: await Appointment.countDocuments({ patientId }),
    };

    res.status(200).json({
      success: true,
      data: dashboardData,
    });
  } catch (error) {
    logger.error(`Error fetching health dashboard: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching dashboard",
      error: error.message,
    });
  }
};

/**
 * Get patient appointments
 * GET /api/patients/appointments
 */
export const getPatientAppointments = async (req, res) => {
  try {
    const patientId = req.user.id;
    const { status } = req.query;

    let filter = { patientId };

    if (status) {
      filter.status = status;
    }

    const appointments = await Appointment.find(filter)
      .populate("doctorId", "name email phone specialization avatar")
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    logger.error(`Error fetching patient appointments: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching appointments",
      error: error.message,
    });
  }
};

/**
 * Remove medical history entry
 * DELETE /api/patients/medical-history/:id
 */
export const removeMedicalHistory = async (req, res) => {
  try {
    const patientId = req.user.id;
    const historyId = req.params.id;

    const patientProfile = await PatientProfile.findOne({ userId: patientId });

    if (!patientProfile) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found",
      });
    }

    patientProfile.medicalHistory = patientProfile.medicalHistory.filter(
      (h) => h._id.toString() !== historyId
    );

    await patientProfile.save();

    logger.info(`Medical history removed for patient ${patientId}`);

    res.status(200).json({
      success: true,
      message: "Medical history removed successfully",
      data: patientProfile,
    });
  } catch (error) {
    logger.error(`Error removing medical history: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error removing medical history",
      error: error.message,
    });
  }
};

/**
 * Remove allergy
 * DELETE /api/patients/allergies/:id
 */
export const removeAllergy = async (req, res) => {
  try {
    const patientId = req.user.id;
    const allergyId = req.params.id;

    const patientProfile = await PatientProfile.findOne({ userId: patientId });

    if (!patientProfile) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found",
      });
    }

    patientProfile.allergies = patientProfile.allergies.filter(
      (a) => a._id.toString() !== allergyId
    );

    await patientProfile.save();

    logger.info(`Allergy removed for patient ${patientId}`);

    res.status(200).json({
      success: true,
      message: "Allergy removed successfully",
      data: patientProfile,
    });
  } catch (error) {
    logger.error(`Error removing allergy: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error removing allergy",
      error: error.message,
    });
  }
};
