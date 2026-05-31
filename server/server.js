import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server } from 'socket.io';
import 'express-async-errors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

import { connectDB } from './config/db.js';
import { logger } from './utils/logger.js';
import { setupSocketHandlers } from './socket/index.js';
import { startScheduler } from './utils/scheduler.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const app = express();
const httpServer = createServer(app);

// ==================== CORS SETUP ====================
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.CLIENT_URL,
].filter(Boolean);

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all for now
    }
  },
  credentials: true,
};

const io = new Server(httpServer, {
  cors: corsOptions,
});

// ==================== MIDDLEWARE ====================
app.use(cors(corsOptions));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(morgan('combined', { stream: { write: msg => logger.info(msg) } }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==================== SOCKET.IO SETUP ====================
setupSocketHandlers(io);

// ==================== ROUTES ====================
// Auth routes
import authRoutes from './routes/auth.js';
app.use('/api/auth', authRoutes);

// User routes
import userRoutes from './routes/users.js';
app.use('/api/users', userRoutes);

// Doctor routes
import doctorRoutes from './routes/doctors.js';
app.use('/api/doctors', doctorRoutes);

// Patient routes
import patientRoutes from './routes/patients.js';
app.use('/api/patients', patientRoutes);

// Appointment routes
import appointmentRoutes from './routes/appointments.js';
app.use('/api/appointments', appointmentRoutes);

// Message routes
import messageRoutes from './routes/messages.js';
app.use('/api/messages', messageRoutes);

// Notification routes
import notificationRoutes from './routes/notifications.js';
app.use('/api/notifications', notificationRoutes);

// Prescription routes
import prescriptionRoutes from './routes/prescriptions.js';
app.use('/api/prescriptions', prescriptionRoutes);

// Review routes
import reviewRoutes from './routes/reviews.js';
app.use('/api/reviews', reviewRoutes);

// Payment routes
import paymentRoutes from './routes/payments.js';
app.use('/api/payments', paymentRoutes);

// Admin routes
import adminRoutes from './routes/admin.js';
app.use('/api/admin', adminRoutes);

// Support routes
import supportRoutes from './routes/support.js';
app.use('/api/support', supportRoutes);

// ==================== HEALTH CHECK ====================
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// ==================== ERROR HANDLING ====================
app.use((err, req, res, next) => {
  logger.error(err);

  // Validation errors
  if (err.array) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: err.array(),
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expired',
    });
  }

  // Generic error
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// ==================== 404 HANDLER ====================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// ==================== START SERVER ====================
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();
    logger.info('✓ MongoDB connected');

    // Start HTTP server
    httpServer.listen(PORT, () => {
      logger.info(`✓ Server running on port ${PORT}`);
      logger.info(`✓ WebSocket server ready`);
    });

    // Start scheduler
    startScheduler(io);
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export { app, httpServer, io };

