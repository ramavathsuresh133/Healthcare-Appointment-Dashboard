const express = require('express');
const router = express.Router();

// Import all route files
const appointmentRoutes = require('./appointments');
const doctorRoutes = require('./doctors');
const patientRoutes = require('./patients');
const messageRoutes = require('./messages');
const prescriptionRoutes = require('./prescriptions');
const paymentRoutes = require('./payments');
const reviewRoutes = require('./reviews');
const notificationRoutes = require('./notifications');
const adminRoutes = require('./admin');
const userRoutes = require('./users');
const authRoutes = require('./auth');

// Mount routes
router.use('/appointments', appointmentRoutes);
router.use('/doctors', doctorRoutes);
router.use('/patients', patientRoutes);
router.use('/messages', messageRoutes);
router.use('/prescriptions', prescriptionRoutes);
router.use('/payments', paymentRoutes);
router.use('/reviews', reviewRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);
router.use('/users', userRoutes);
router.use('/auth', authRoutes);

module.exports = router;
