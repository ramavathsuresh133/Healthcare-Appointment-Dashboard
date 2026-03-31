import express from 'express';
import { auth } from '../middleware/auth.js';
import {
  createTicket,
  getAllTickets,
  getMyTickets
} from '../controllers/supportController.js';

const router = express.Router();

router.post('/tickets', auth, createTicket);
router.get('/tickets', auth, getAllTickets);
router.get('/my-tickets', auth, getMyTickets);

export default router;
