import express from 'express';
import { auth, patientOnly } from '../middleware/auth.js';
import {
  getPatientProfile,
  updatePatientProfile,
  getHealthDashboard,
  addMedicalHistory,
  addAllergy,
  getPatientAppointments,
  removeMedicalHistory,
  removeAllergy
} from '../controllers/patientController.js';

const router = express.Router();

router.get('/dashboard', auth, patientOnly, getHealthDashboard);
router.get('/profile', auth, patientOnly, getPatientProfile);
router.put('/profile', auth, patientOnly, updatePatientProfile);
router.get('/appointments', auth, patientOnly, getPatientAppointments);
router.post('/medical-history', auth, patientOnly, addMedicalHistory);
router.delete('/medical-history/:id', auth, patientOnly, removeMedicalHistory);
router.post('/allergies', auth, patientOnly, addAllergy);
router.delete('/allergies/:id', auth, patientOnly, removeAllergy);

export default router;
