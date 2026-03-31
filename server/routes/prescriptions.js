import express from 'express';
import { auth, doctorOnly } from '../middleware/auth.js';
import {
  createPrescription,
  getPrescriptions,
  getPrescriptionById,
  updatePrescription,
  deletePrescription,
  getPrescriptionForAppointment,
  generatePrescriptionPDF
} from '../controllers/prescriptionController.js';

const router = express.Router();

router.post('/', auth, doctorOnly, createPrescription);
router.get('/', auth, getPrescriptions);
router.get('/me', auth, getPrescriptions);
router.get('/appointment/:appointmentId', auth, getPrescriptionForAppointment);
router.get('/:id', auth, getPrescriptionById);
router.put('/:id', auth, doctorOnly, updatePrescription);
router.delete('/:id', auth, doctorOnly, deletePrescription);
router.get('/:id/pdf', auth, generatePrescriptionPDF);

export default router;
