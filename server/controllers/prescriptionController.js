// prescriptionController.js - Prescription management and generation
import Prescription from "../models/Prescription.js";
import Appointment from "../models/Appointment.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import { logger } from "../utils/logger.js";

/**
 * Create prescription
 * POST /api/prescriptions
 */
export const createPrescription = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const {
      appointmentId,
      patientId,
      medications,
      diagnosis,
      instructions,
      followUpDate,
    } = req.body;

    if (
      !appointmentId ||
      !patientId ||
      !medications ||
      !diagnosis ||
      !instructions
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Verify doctor owns the appointment
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment || appointment.doctorId.toString() !== doctorId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to create prescription for this appointment",
      });
    }

    // Create prescription
    const prescription = new Prescription({
      appointmentId,
      doctorId,
      patientId,
      medications,
      diagnosis,
      instructions,
      followUpDate,
      prescribedDate: new Date(),
    });

    await prescription.save();

    // Update appointment with prescription
    appointment.prescriptionId = prescription._id;
    await appointment.save();

    // Create notification for patient
    const notification = new Notification({
      userId: patientId,
      type: "prescription_ready",
      title: "New Prescription",
      message: "Your doctor has prescribed new medications",
      relatedId: prescription._id,
      relatedModel: "Prescription",
    });
    await notification.save();

    logger.info(`Prescription created: ${prescription._id}`);

    res.status(201).json({
      success: true,
      message: "Prescription created successfully",
      data: prescription,
    });
  } catch (error) {
    logger.error(`Error creating prescription: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error creating prescription",
      error: error.message,
    });
  }
};

/**
 * Get prescriptions for patient
 * GET /api/prescriptions
 */
export const getPrescriptions = async (req, res) => {
  try {
    const userId = req.user.id;
    const { role } = req.user;

    let filter = {};

    if (role === "patient") {
      filter.patientId = userId;
    } else if (role === "doctor") {
      filter.doctorId = userId;
    }

    const prescriptions = await Prescription.find(filter)
      .populate("patientId", "name email avatar")
      .populate("doctorId", "name email avatar specialization")
      .sort({ prescribedDate: -1 });

    res.status(200).json({
      success: true,
      count: prescriptions.length,
      data: prescriptions,
    });
  } catch (error) {
    logger.error(`Error fetching prescriptions: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching prescriptions",
      error: error.message,
    });
  }
};

/**
 * Get prescription by ID
 * GET /api/prescriptions/:id
 */
export const getPrescriptionById = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate("patientId", "name email avatar dateOfBirth phone")
      .populate("doctorId", "name email avatar specialization")
      .populate("appointmentId");

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: "Prescription not found",
      });
    }

    // Check authorization
    if (
      prescription.patientId._id.toString() !== req.user.id &&
      prescription.doctorId._id.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this prescription",
      });
    }

    res.status(200).json({
      success: true,
      data: prescription,
    });
  } catch (error) {
    logger.error(`Error fetching prescription: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching prescription",
      error: error.message,
    });
  }
};

/**
 * Update prescription
 * PUT /api/prescriptions/:id
 */
export const updatePrescription = async (req, res) => {
  try {
    const { medications, instructions, diagnosis, followUpDate } = req.body;
    const prescription = await Prescription.findById(req.params.id);

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: "Prescription not found",
      });
    }

    // Check authorization
    if (
      prescription.doctorId.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this prescription",
      });
    }

    // Update fields
    if (medications) prescription.medications = medications;
    if (instructions) prescription.instructions = instructions;
    if (diagnosis) prescription.diagnosis = diagnosis;
    if (followUpDate) prescription.followUpDate = followUpDate;

    await prescription.save();

    logger.info(`Prescription ${req.params.id} updated`);

    res.status(200).json({
      success: true,
      message: "Prescription updated successfully",
      data: prescription,
    });
  } catch (error) {
    logger.error(`Error updating prescription: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error updating prescription",
      error: error.message,
    });
  }
};

/**
 * Delete prescription
 * DELETE /api/prescriptions/:id
 */
export const deletePrescription = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: "Prescription not found",
      });
    }

    // Check authorization
    if (
      prescription.doctorId.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this prescription",
      });
    }

    await Prescription.findByIdAndDelete(req.params.id);

    logger.info(`Prescription ${req.params.id} deleted`);

    res.status(200).json({
      success: true,
      message: "Prescription deleted successfully",
    });
  } catch (error) {
    logger.error(`Error deleting prescription: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error deleting prescription",
      error: error.message,
    });
  }
};

/**
 * Get prescriptions for appointment
 * GET /api/prescriptions/appointment/:appointmentId
 */
export const getPrescriptionForAppointment = async (req, res) => {
  try {
    const prescription = await Prescription.findOne({
      appointmentId: req.params.appointmentId,
    })
      .populate("patientId", "name email")
      .populate("doctorId", "name email");

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: "No prescription found for this appointment",
      });
    }

    res.status(200).json({
      success: true,
      data: prescription,
    });
  } catch (error) {
    logger.error(`Error fetching appointment prescription: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error fetching prescription",
      error: error.message,
    });
  }
};

/**
 * Generate PDF prescription
 * GET /api/prescriptions/:id/pdf
 */
export const generatePrescriptionPDF = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate("patientId", "name email dateOfBirth phone")
      .populate("doctorId", "name email specialization");

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: "Prescription not found",
      });
    }

    // Check authorization
    if (
      prescription.patientId._id.toString() !== req.user.id &&
      prescription.doctorId._id.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to download this prescription",
      });
    }

    // Generate HTML content for PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Prescription</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          .header { text-align: center; margin-bottom: 30px; }
          .header h1 { margin: 0; color: #333; }
          .section { margin-bottom: 20px; }
          .section-title { font-weight: bold; color: #2563eb; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; }
          table tr { border-bottom: 1px solid #ddd; }
          table td { padding: 8px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>MEDICAL PRESCRIPTION</h1>
          <p>Date: ${new Date(prescription.prescribedDate).toLocaleDateString()}</p>
        </div>

        <div class="section">
          <div class="section-title">PATIENT INFORMATION</div>
          <p><strong>Name:</strong> ${prescription.patientId.name}</p>
          <p><strong>Email:</strong> ${prescription.patientId.email}</p>
          <p><strong>Phone:</strong> ${prescription.patientId.phone}</p>
          <p><strong>DOB:</strong> ${new Date(prescription.patientId.dateOfBirth).toLocaleDateString()}</p>
        </div>

        <div class="section">
          <div class="section-title">DOCTOR INFORMATION</div>
          <p><strong>Doctor:</strong> Dr. ${prescription.doctorId.name}</p>
          <p><strong>Specialization:</strong> ${prescription.doctorId.specialization}</p>
        </div>

        <div class="section">
          <div class="section-title">DIAGNOSIS</div>
          <p>${prescription.diagnosis}</p>
        </div>

        <div class="section">
          <div class="section-title">MEDICATIONS</div>
          <table>
            <tr>
              <th style="text-align: left;">Medication</th>
              <th style="text-align: left;">Dosage</th>
              <th style="text-align: left;">Duration</th>
            </tr>
            ${prescription.medications
        .map(
          (med) => `
              <tr>
                <td>${med.name}</td>
                <td>${med.dosage}</td>
                <td>${med.duration}</td>
              </tr>
            `
        )
        .join("")}
          </table>
        </div>

        <div class="section">
          <div class="section-title">INSTRUCTIONS</div>
          <p>${prescription.instructions}</p>
        </div>

        ${prescription.followUpDate
        ? `<div class="section">
          <div class="section-title">FOLLOW-UP</div>
          <p>Next appointment: ${new Date(prescription.followUpDate).toLocaleDateString()}</p>
        </div>`
        : ""
      }
      </body>
      </html>
    `;

    // For now, return the HTML (in production, use a PDF library like pdfkit)
    res.setHeader("Content-Type", "text/html");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=prescription_${prescription._id}.html`
    );
    res.send(htmlContent);
  } catch (error) {
    logger.error(`Error generating prescription PDF: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Error generating PDF",
      error: error.message,
    });
  }
};
