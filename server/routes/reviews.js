import express from 'express';
import { auth } from '../middleware/auth.js';
import {
  createReview,
  getDoctorReviews,
  getReviewById,
  updateReview,
  deleteReview,
  markAsHelpful,
  getMyReviews
} from '../controllers/reviewController.js';

const router = express.Router();

router.post('/', auth, createReview);
router.get('/doctor/:doctorId', getDoctorReviews);
router.get('/my-reviews', auth, getMyReviews);
router.get('/:id', getReviewById);
router.put('/:id', auth, updateReview);
router.delete('/:id', auth, deleteReview);
router.put('/:id/helpful', auth, markAsHelpful);

export default router;
