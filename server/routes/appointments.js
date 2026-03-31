import express from 'express';
import { auth, patientOnly } from '../middleware/auth.js';
import {
  bookAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  rescheduleAppointment,
  cancelAppointment,
  getUpcomingAppointments
} from '../controllers/appointmentController.js';

const router = express.Router();

router.get('/upcoming', auth, getUpcomingAppointments);
router.post('/', auth, patientOnly, bookAppointment);
router.get('/', auth, getAppointments);
router.get('/:id', auth, getAppointmentById);
router.put('/:id', auth, updateAppointmentStatus);
router.put('/:id/reschedule', auth, rescheduleAppointment);
router.delete('/:id', auth, cancelAppointment);

export default router;
