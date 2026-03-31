import express from 'express';
import { auth } from '../middleware/auth.js';
import {
  getNotifications,
  getNotificationById,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
  getUnreadCount,
  getNotificationsByType,
  getPreferences,
  updatePreferences
} from '../controllers/notificationController.js';

const router = express.Router();

router.get('/', auth, getNotifications);
router.get('/unread/count', auth, getUnreadCount);
router.get('/type/:type', auth, getNotificationsByType);
router.get('/preferences', auth, getPreferences);
router.put('/preferences', auth, updatePreferences);
router.put('/read-all', auth, markAllAsRead);
router.get('/:id', auth, getNotificationById);
router.put('/:id/read', auth, markAsRead);
router.delete('/:id', auth, deleteNotification);
router.delete('/', auth, deleteAllNotifications);

export default router;
