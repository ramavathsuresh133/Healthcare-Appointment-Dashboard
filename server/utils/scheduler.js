import cron from 'node-cron';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import { sendAppointmentReminderEmail } from '../utils/email.js';
import { logger } from './logger.js';

export const startScheduler = (io) => {
  // Run every minute to check for appointments
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const futureTime = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours from now

      // Find confirmed appointments within the next 24 hours that haven't been reminded yet
      const upcomingAppointments = await Appointment.find({
        date: { $gte: now, $lte: futureTime },
        status: 'confirmed',
        reminderSent: false,
      })
        .populate('patientId', 'email name')
        .populate('doctorId', 'name');

      for (const appointment of upcomingAppointments) {
        // Send email reminder
        const appointmentTime = new Date(appointment.date);
        appointmentTime.setHours(parseInt(appointment.time.split(':')[0]));
        appointmentTime.setMinutes(parseInt(appointment.time.split(':')[1]));

        await sendAppointmentReminderEmail(
          appointment.patientId.email,
          appointment.doctorId.name,
          appointmentTime.toLocaleString()
        );

        // Emit socket event for real-time reminder
        io.emit('appointment_reminder', {
          appointmentId: appointment._id,
          patientId: appointment.patientId._id,
          doctorId: appointment.doctorId._id,
          doctorName: appointment.doctorId.name,
          appointmentTime: appointmentTime,
        });

        // Mark as reminded
        appointment.reminderSent = true;
        await appointment.save();

        logger.info(`Reminder sent for appointment: ${appointment._id}`);
      }
    } catch (error) {
      logger.error('Scheduler error:', error);
    }
  });

  logger.info('✓ Appointment reminder scheduler started');
};
