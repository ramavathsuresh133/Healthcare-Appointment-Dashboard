// appointmentController.js - Appointment booking and management
import Appointment from "../models/Appointment.js";
import DoctorProfile from "../models/DoctorProfile.js";
import PatientProfile from "../models/PatientProfile.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { sendEmail } from "../utils/email.js";
import { logger } from "../utils/logger.js";

/**
 * Book an appointment
 * POST /api/appointments
 */
export const bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot, reason, symptoms, consultationType } = req.body;
    const patientId = req.user.id;

    // Validate required fields
    if (!doctorId || !date || !timeSlot || !reason) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Check if doctor exists
    const doctor = await User.findById(doctorId).populate("doctorProfile");
    if (!doctor || doctor.role !== "doctor") {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    // Check if time slot is available
    const existingAppointment = await Appointment.findOne({
      doctorId,
      date,
      time: timeSlot,
      status: { $in: ["pending", "confirmed"] },
    });

    if (existingAppointment) {
      return res.status(400).json({
        success: false,
        message: "This time slot is not available",
      });
    }

    // Create appointment
    const appointment = new Appointment({
      patientId,
      doctorId,
      date,
      time: timeSlot,
      reason,
      symptoms,
      type: consultationType || 'in-person',
      consultationFee: doctor.doctorProfile?.consultationFee || 0, // Capture fee
      status: "pending",
    });

    await appointment.save();

    // Create notification for doctor
    await Notification.create({
      userId: doctorId,
      type: "appointment_booked", // Fixed type to match enum
      title: "New Appointment Booked",
      message: `A new appointment has been booked for ${date} at ${timeSlot}.`,
      relatedId: appointment._id,
      relatedModel: "Appointment",
    });

    res.status(201).json({
      success: true,
      message: "Appointment request sent",
      data: appointment,
    });
  } catch (error) {
    logger.error(`Error booking appointment: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error booking appointment",
      error: error.message,
    });
  }
};

/**
 * Get appointments for current user
 * GET /api/appointments
 */
export const getAppointments = async (req, res) => {
  try {
    const { status, sortBy = "date", upcoming } = req.query;
    const userId = req.user.id;
    const userRole = req.user.role;

    let filter = {};

    // Filter based on user role
    if (userRole === "patient") {
      filter.patientId = userId;
    } else if (userRole === "doctor") {
      filter.doctorId = userId;
    }

    // Handle upcoming filter — show pending + confirmed appointments
    if (upcoming === 'true' || upcoming === true) {
      filter.status = { $in: ["pending", "confirmed"] };
    } else if (status) {
      // Filter by explicit status if provided
      filter.status = status;
    }

    const appointments = await Appointment.find(filter)
      .populate("patientId", "name email avatar")
      .populate("doctorId", "name email avatar")
      .sort({ date: sortBy === "date" ? 1 : -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    logger.error(`Error fetching appointments: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching appointments",
      error: error.message,
    });
  }
};



/**
 * Get appointment by ID
 * GET /api/appointments/:id
 */
export const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("patientId", "name email avatar phone")
      .populate("doctorId", "name email avatar phone")
      .populate("prescriptionId");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    res.status(200).json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    logger.error(`Error fetching appointment: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching appointment",
      error: error.message,
    });
  }
};

/**
 * Update appointment status
 * PUT /api/appointments/:id
 */
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const validStatuses = [
      "pending",
      "confirmed",
      "in-progress",
      "completed",
      "cancelled",
      "no-show"
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Authorization:
    // - Doctors can update any status on THEIR appointments
    // - Patients can only CANCEL their own appointments
    // - Admins can do anything
    const isDoctor = appointment.doctorId.toString() === req.user.id;
    const isPatient = appointment.patientId.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isDoctor && !isAdmin && !(isPatient && status === "cancelled")) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this appointment",
      });
    }

    appointment.status = status;
    if (notes) appointment.notes = notes;

    await appointment.save();

    // Create notification for patient
    if (status === "confirmed") {
      const notification = new Notification({
        userId: appointment.patientId,
        type: "appointment_confirmed",
        title: "Appointment Confirmed",
        message: `Your appointment has been confirmed for ${appointment.date}`,
        relatedId: appointment._id,
        relatedModel: "Appointment",
      });
      await notification.save();
    }

    logger.info(`Appointment ${req.params.id} updated to ${status}`);

    res.status(200).json({
      success: true,
      message: "Appointment updated successfully",
      data: appointment,
    });
  } catch (error) {
    logger.error(`Error updating appointment: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error updating appointment",
      error: error.message,
    });
  }
};

/**
 * Reschedule appointment
 * PUT /api/appointments/:id/reschedule
 */
export const rescheduleAppointment = async (req, res) => {
  try {
    const { date, timeSlot, reason } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Check authorization
    if (
      appointment.patientId.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to reschedule this appointment",
      });
    }

    // Check if new slot is available
    const existingAppointment = await Appointment.findOne({
      doctorId: appointment.doctorId,
      date,
      timeSlot,
      status: { $in: ["pending", "confirmed"] },
      _id: { $ne: req.params.id },
    });

    if (existingAppointment) {
      return res.status(400).json({
        success: false,
        message: "This time slot is not available",
      });
    }

    appointment.date = date;
    appointment.timeSlot = timeSlot;
    if (reason) appointment.reason = reason;

    await appointment.save();

    // Notify doctor
    const notification = new Notification({
      userId: appointment.doctorId,
      type: "appointment_rescheduled",
      title: "Appointment Rescheduled",
      message: `Appointment rescheduled to ${date} at ${timeSlot}`,
      relatedId: appointment._id,
      relatedModel: "Appointment",
    });
    await notification.save();

    logger.info(`Appointment ${req.params.id} rescheduled`);

    res.status(200).json({
      success: true,
      message: "Appointment rescheduled successfully",
      data: appointment,
    });
  } catch (error) {
    logger.error(`Error rescheduling appointment: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error rescheduling appointment",
      error: error.message,
    });
  }
};

/**
 * Cancel appointment
 * DELETE /api/appointments/:id
 */
export const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Check authorization
    if (
      appointment.patientId.toString() !== req.user.id &&
      appointment.doctorId.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this appointment",
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    logger.info(`Appointment ${req.params.id} cancelled`);

    res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      data: appointment,
    });
  } catch (error) {
    logger.error(`Error cancelling appointment: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error cancelling appointment",
      error: error.message,
    });
  }
};

/**
 * Get upcoming appointments
 * GET /api/appointments/upcoming
 */
export const getUpcomingAppointments = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let filter = {
      status: { $in: ["pending", "confirmed"] },
      date: { $gte: new Date() },
    };

    if (userRole === "patient") {
      filter.patientId = userId;
    } else if (userRole === "doctor") {
      filter.doctorId = userId;
    }

    const appointments = await Appointment.find(filter)
      .populate("patientId", "name email avatar")
      .populate("doctorId", "name email avatar")
      .sort({ date: 1 })
      .limit(10);

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    logger.error(`Error fetching upcoming appointments: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching upcoming appointments",
      error: error.message,
    });
  }
};

/**
 * Get appointment history
 * GET /api/appointments/history
 */
export const getAppointmentHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let filter = {
      status: "completed",
      date: { $lt: new Date() },
    };

    if (userRole === "patient") {
      filter.patientId = userId;
    } else if (userRole === "doctor") {
      filter.doctorId = userId;
    }

    const appointments = await Appointment.find(filter)
      .populate("patientId", "name email avatar")
      .populate("doctorId", "name email avatar")
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    logger.error(`Error fetching appointment history: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching appointment history",
      error: error.message,
    });
  }
};

/**
 * Get available time slots for a doctor
 * GET /api/appointments/doctor/:doctorId/slots
 */
export const getAvailableSlots = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;

    const doctor = await User.findById(doctorId).populate("doctorProfile");

    if (!doctor || doctor.role !== "doctor") {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    // Get all booked appointments for this date
    const bookedSlots = await Appointment.find({
      doctorId,
      date,
      status: { $in: ["pending", "confirmed"] },
    });

    const bookedTimes = bookedSlots.map((apt) => apt.timeSlot);

    // Define available slots
    const allSlots = [
      "09:00",
      "09:30",
      "10:00",
      "10:30",
      "11:00",
      "11:30",
      "14:00",
      "14:30",
      "15:00",
      "15:30",
      "16:00",
      "16:30",
      "17:00",
    ];

    const availableSlots = allSlots.filter(
      (slot) => !bookedTimes.includes(slot)
    );

    res.status(200).json({
      success: true,
      availableSlots,
    });
  } catch (error) {
    logger.error(`Error fetching available slots: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching available slots",
      error: error.message,
    });
  }
};
