import express from 'express';
import { auth, doctorOnly } from '../middleware/auth.js';
import {
  getAllDoctors,
  getDoctorById,
  updateDoctorProfile,
  updateAvailableSlots,
  getDoctorStats,
  getDoctorReviews,
  getDoctorPatients,
  getDoctorEarnings,
  getDoctorInsights,
  getPendingTasks,
  addPatientRecord,
  uploadAvatar,
  requestWithdrawal,
  getEarningsStatement,
  getPatientHistory
} from '../controllers/doctorController.js';

const router = express.Router();

router.get('/', getAllDoctors);
router.get('/stats', auth, doctorOnly, getDoctorStats);
router.get('/earnings', auth, doctorOnly, getDoctorEarnings);
router.get('/insights', auth, doctorOnly, getDoctorInsights);
router.get('/pending-tasks', auth, doctorOnly, getPendingTasks);
router.get('/patients', auth, doctorOnly, getDoctorPatients);
router.get('/patients/:id/history', auth, doctorOnly, getPatientHistory);
router.get('/statement', auth, doctorOnly, getEarningsStatement);
router.post('/withdraw', auth, doctorOnly, requestWithdrawal);
router.post('/add-record', auth, doctorOnly, addPatientRecord);
router.put('/profile', auth, doctorOnly, updateDoctorProfile);
router.post('/avatar', auth, uploadAvatar);
router.put('/slots', auth, doctorOnly, updateAvailableSlots);
router.get('/:id', getDoctorById);
router.get('/:id/reviews', getDoctorReviews);

export default router;
