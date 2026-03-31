import express from 'express';
import { auth, adminOnly } from '../middleware/auth.js';
import {
  createPaymentIntent,
  confirmPayment,
  getPayments,
  getPaymentById,
  refundPayment,
  handleStripeWebhook,
  getRevenueStats
} from '../controllers/paymentController.js';

const router = express.Router();

router.post('/create-intent', auth, createPaymentIntent);
router.post('/confirm', auth, confirmPayment);
router.get('/', auth, getPayments);
router.get('/stats', auth, adminOnly, getRevenueStats);
router.post('/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook);
router.get('/:id', auth, getPaymentById);
router.post('/:id/refund', auth, adminOnly, refundPayment);

export default router;
