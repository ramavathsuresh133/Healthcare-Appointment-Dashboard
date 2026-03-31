import nodemailer from 'nodemailer';
import { logger } from './logger.js';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      html,
    });
    logger.info(`Email sent to ${to}`);
    return true;
  } catch (error) {
    logger.error(`Email sending failed: ${error.message}`);
    return false;
  }
};

export const sendVerificationEmail = (email, token) => {
  const verificationUrl = `${process.env.CLIENT_URL}/verify-email?token=${token}`;
  
  const html = `
    <h2>Email Verification</h2>
    <p>Please click the link below to verify your email:</p>
    <a href="${verificationUrl}">Verify Email</a>
    <p>Link expires in 24 hours.</p>
  `;

  return sendEmail(email, 'Email Verification - Healthcare Dashboard', html);
};

export const sendPasswordResetEmail = (email, token) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
  
  const html = `
    <h2>Password Reset</h2>
    <p>Please click the link below to reset your password:</p>
    <a href="${resetUrl}">Reset Password</a>
    <p>Link expires in 24 hours.</p>
  `;

  return sendEmail(email, 'Password Reset - Healthcare Dashboard', html);
};

export const sendAppointmentConfirmationEmail = (doctorName, patientEmail, appointmentDetails) => {
  const html = `
    <h2>Appointment Confirmation</h2>
    <p>Your appointment with Dr. ${doctorName} has been confirmed.</p>
    <p><strong>Date:</strong> ${appointmentDetails.date}</p>
    <p><strong>Time:</strong> ${appointmentDetails.time}</p>
    <p><strong>Type:</strong> ${appointmentDetails.type}</p>
  `;

  return sendEmail(patientEmail, 'Appointment Confirmation - Healthcare Dashboard', html);
};

export const sendAppointmentReminderEmail = (patientEmail, doctorName, appointmentTime) => {
  const html = `
    <h2>Appointment Reminder</h2>
    <p>This is a reminder about your upcoming appointment with Dr. ${doctorName}.</p>
    <p><strong>Time:</strong> ${appointmentTime}</p>
    <p>Please make sure to be ready on time.</p>
  `;

  return sendEmail(patientEmail, 'Appointment Reminder - Healthcare Dashboard', html);
};

export const sendPrescriptionEmail = (patientEmail, doctorName, diagnosis) => {
  const html = `
    <h2>New Prescription</h2>
    <p>Dr. ${doctorName} has issued a new prescription for you.</p>
    <p><strong>Diagnosis:</strong> ${diagnosis}</p>
    <p>Please log in to view your full prescription details.</p>
  `;

  return sendEmail(patientEmail, 'New Prescription - Healthcare Dashboard', html);
};
