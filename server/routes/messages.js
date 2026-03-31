import express from 'express';
import { auth } from '../middleware/auth.js';
import {
  createConversation,
  getConversations,
  getMessages,
  sendMessage,
  markMessagesAsRead,
  uploadMessageFile,
  deleteMessage,
  getUnreadCount,
  searchMessages,
  deleteConversation
} from '../controllers/messageController.js';
import multer from 'multer';

const router = express.Router();
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage });

router.post('/conversation', auth, createConversation);
router.get('/conversations', auth, getConversations);
router.get('/conversation/:conversationId', auth, getMessages);
router.post('/', auth, sendMessage);
router.put('/mark-read', auth, markMessagesAsRead);
router.post('/upload', auth, upload.single('file'), uploadMessageFile);
router.get('/unread-count', auth, getUnreadCount);
router.get('/search', auth, searchMessages);
router.delete('/:id', auth, deleteMessage);
router.delete('/conversation/:id', auth, deleteConversation);

export default router;
