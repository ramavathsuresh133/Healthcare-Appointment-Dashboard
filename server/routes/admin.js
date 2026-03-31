import express from 'express';
import { auth, adminOnly } from '../middleware/auth.js';
import {
  getDashboardStats,
  getAllUsers,
  verifyDoctor,
  rejectDoctor,
  suspendUser,
  unsuspendUser,
  getAppointmentAnalytics,
  getRevenueAnalytics,
  deleteUser
} from '../controllers/adminController.js';

const router = express.Router();

router.get('/stats', auth, adminOnly, getDashboardStats);
router.get('/users', auth, adminOnly, getAllUsers);
router.put('/doctors/:id/verify', auth, adminOnly, verifyDoctor);
router.put('/doctors/:id/reject', auth, adminOnly, rejectDoctor);
router.put('/users/:id/suspend', auth, adminOnly, suspendUser);
router.put('/users/:id/unsuspend', auth, adminOnly, unsuspendUser);
router.get('/analytics/appointments', auth, adminOnly, getAppointmentAnalytics);
router.get('/analytics/revenue', auth, adminOnly, getRevenueAnalytics);
router.delete('/users/:id', auth, adminOnly, deleteUser);

export default router;
