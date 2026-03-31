import express from 'express';
import { auth } from '../middleware/auth.js';
import {
  getCurrentUserProfile,
  updateUserProfile,
  uploadAvatar,
  changePassword,
  getUserById,
  searchUsers,
  deleteAccount,
  getPublicProfile,
  updateNotificationPreferences,
  addWalletFunds,
  getWalletBalance,
} from '../controllers/userController.js';
import multer from 'multer';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/profile', auth, getCurrentUserProfile);
router.put('/profile', auth, updateUserProfile);
router.post('/avatar', auth, upload.single('avatar'), uploadAvatar);
router.put('/change-password', auth, changePassword);
router.get('/search', auth, searchUsers);
router.get('/public/:id', getPublicProfile);
router.put('/notifications', auth, updateNotificationPreferences);
router.delete('/account', auth, deleteAccount);
router.post('/wallet/add', auth, addWalletFunds);
router.get('/wallet/balance', auth, getWalletBalance);
router.get('/:id', auth, getUserById);

export default router;
