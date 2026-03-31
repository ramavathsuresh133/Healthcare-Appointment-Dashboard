# 🔗 Backend Routes - Controller Mapping

## Complete Route Structure

This document shows which controller functions to use for each route.

---

## Appointment Routes
### File: `/server/routes/appointments.js`

```javascript
const express = require('express');
const router = express.Router();
const appointmentCtrl = require('../controllers/appointmentController');
const { authenticate, authorize } = require('../middleware/auth');

// Protect all routes
router.use(authenticate);

// Book appointment
router.post('/', appointmentCtrl.bookAppointment);
// Example: POST /api/appointments
// Body: { doctorId, date, timeSlot, reason, symptoms }

// Get user's appointments
router.get('/', appointmentCtrl.getAppointments);
// Example: GET /api/appointments?status=scheduled&sortBy=date

// Get appointment by ID
router.get('/:id', appointmentCtrl.getAppointmentById);
// Example: GET /api/appointments/507f1f77bcf86cd799439011

// Update appointment status
router.put('/:id', authorize(['doctor', 'admin']), appointmentCtrl.updateAppointmentStatus);
// Example: PUT /api/appointments/507f1f77bcf86cd799439011
// Body: { status, notes }

// Reschedule appointment
router.put('/:id/reschedule', appointmentCtrl.rescheduleAppointment);
// Example: PUT /api/appointments/507f1f77bcf86cd799439011/reschedule
// Body: { date, timeSlot, reason }

// Cancel appointment
router.delete('/:id', appointmentCtrl.cancelAppointment);
// Example: DELETE /api/appointments/507f1f77bcf86cd799439011

// Get upcoming appointments
router.get('/upcoming', appointmentCtrl.getUpcomingAppointments);
// Example: GET /api/appointments/upcoming

// Get available slots
router.get('/doctor/:doctorId/slots', appointmentCtrl.getAvailableSlots);
// Example: GET /api/appointments/doctor/507f1f77bcf86cd799439011/slots?date=2026-02-25

module.exports = router;
```

---

## Doctor Routes
### File: `/server/routes/doctors.js`

```javascript
const express = require('express');
const router = express.Router();
const doctorCtrl = require('../controllers/doctorController');
const { authenticate, authorize } = require('../middleware/auth');

// Get all doctors (public)
router.get('/', doctorCtrl.getAllDoctors);
// Example: GET /api/doctors?specialization=Cardiology&experience=5

// Get doctor by ID (public)
router.get('/:id', doctorCtrl.getDoctorById);
// Example: GET /api/doctors/507f1f77bcf86cd799439011

// Protected routes
router.use(authenticate);

// Doctor profile operations
router.put('/profile', authorize(['doctor']), doctorCtrl.updateDoctorProfile);
// Example: PUT /api/doctors/profile
// Body: { specialization, experience, bio, qualifications, fees }

router.put('/slots', authorize(['doctor']), doctorCtrl.updateAvailableSlots);
// Example: PUT /api/doctors/slots
// Body: { availableSlots: ['09:00', '09:30', ...] }

router.get('/stats', authorize(['doctor']), doctorCtrl.getDoctorStats);
// Example: GET /api/doctors/stats

router.get('/:id/reviews', doctorCtrl.getDoctorReviews);
// Example: GET /api/doctors/507f1f77bcf86cd799439011/reviews?rating=5

router.get('/patients', authorize(['doctor']), doctorCtrl.getDoctorPatients);
// Example: GET /api/doctors/patients

router.get('/earnings', authorize(['doctor']), doctorCtrl.getDoctorEarnings);
// Example: GET /api/doctors/earnings?month=2026-02

module.exports = router;
```

---

## Patient Routes
### File: `/server/routes/patients.js`

```javascript
const express = require('express');
const router = express.Router();
const patientCtrl = require('../controllers/patientController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.use(authorize(['patient']));

// Profile operations
router.get('/profile', patientCtrl.getPatientProfile);
// Example: GET /api/patients/profile

router.put('/profile', patientCtrl.updatePatientProfile);
// Example: PUT /api/patients/profile
// Body: { dateOfBirth, gender, bloodType, emergencyContact }

// Medical history
router.post('/medical-history', patientCtrl.addMedicalHistory);
// Example: POST /api/patients/medical-history
// Body: { condition, diagnosis, treatment, startDate, endDate }

router.delete('/medical-history/:id', patientCtrl.removeMedicalHistory);
// Example: DELETE /api/patients/medical-history/507f1f77bcf86cd799439011

// Allergies
router.post('/allergies', patientCtrl.addAllergy);
// Example: POST /api/patients/allergies
// Body: { allergen, severity, reaction }

router.delete('/allergies/:id', patientCtrl.removeAllergy);
// Example: DELETE /api/patients/allergies/507f1f77bcf86cd799439011

// Dashboard and history
router.get('/dashboard', patientCtrl.getHealthDashboard);
// Example: GET /api/patients/dashboard

router.get('/appointments', patientCtrl.getPatientAppointments);
// Example: GET /api/patients/appointments?status=completed

module.exports = router;
```

---

## Message Routes
### File: `/server/routes/messages.js`

```javascript
const express = require('express');
const router = express.Router();
const messageCtrl = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');
const uploadMiddleware = require('../middleware/upload');

router.use(authenticate);

// Conversation management
router.post('/conversation', messageCtrl.createConversation);
// Example: POST /api/messages/conversation
// Body: { participantId }

router.get('/conversations', messageCtrl.getConversations);
// Example: GET /api/messages/conversations

// Message operations
router.get('/conversation/:conversationId', messageCtrl.getMessages);
// Example: GET /api/messages/conversation/507f1f77bcf86cd799439011?limit=50&skip=0

router.post('/', messageCtrl.sendMessage);
// Example: POST /api/messages
// Body: { conversationId, text, fileUrl?, fileType? }

router.delete('/:id', messageCtrl.deleteMessage);
// Example: DELETE /api/messages/507f1f77bcf86cd799439011

// Read receipts
router.put('/mark-read', messageCtrl.markMessagesAsRead);
// Example: PUT /api/messages/mark-read
// Body: { conversationId }

router.get('/unread-count', messageCtrl.getUnreadCount);
// Example: GET /api/messages/unread-count

// File upload
router.post('/upload', uploadMiddleware.single('file'), messageCtrl.uploadMessageFile);
// Example: POST /api/messages/upload (multipart form data)

// Search
router.get('/search', messageCtrl.searchMessages);
// Example: GET /api/messages/search?query=test&conversationId=507f...

module.exports = router;
```

---

## Prescription Routes
### File: `/server/routes/prescriptions.js`

```javascript
const express = require('express');
const router = express.Router();
const prescriptionCtrl = require('../controllers/prescriptionController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// Create prescription (doctor only)
router.post('/', authorize(['doctor']), prescriptionCtrl.createPrescription);
// Example: POST /api/prescriptions
// Body: { appointmentId, patientId, medications, diagnosis, instructions, followUpDate }

// Get prescriptions
router.get('/', prescriptionCtrl.getPrescriptions);
// Example: GET /api/prescriptions

// Get specific prescription
router.get('/:id', prescriptionCtrl.getPrescriptionById);
// Example: GET /api/prescriptions/507f1f77bcf86cd799439011

// Update prescription (doctor only)
router.put('/:id', authorize(['doctor']), prescriptionCtrl.updatePrescription);
// Example: PUT /api/prescriptions/507f1f77bcf86cd799439011
// Body: { medications, instructions, diagnosis, followUpDate }

// Delete prescription (doctor only)
router.delete('/:id', authorize(['doctor']), prescriptionCtrl.deletePrescription);
// Example: DELETE /api/prescriptions/507f1f77bcf86cd799439011

// Get appointment prescription
router.get('/appointment/:appointmentId', prescriptionCtrl.getPrescriptionForAppointment);
// Example: GET /api/prescriptions/appointment/507f1f77bcf86cd799439011

// Generate PDF
router.get('/:id/pdf', prescriptionCtrl.generatePrescriptionPDF);
// Example: GET /api/prescriptions/507f1f77bcf86cd799439011/pdf

module.exports = router;
```

---

## Payment Routes
### File: `/server/routes/payments.js`

```javascript
const express = require('express');
const router = express.Router();
const paymentCtrl = require('../controllers/paymentController');
const { authenticate, authorize } = require('../middleware/auth');

// Webhook (no auth needed)
router.post('/webhook', express.raw({type: 'application/json'}), paymentCtrl.handleStripeWebhook);
// Example: Stripe sends to POST /api/payments/webhook

router.use(authenticate);

// Create payment intent
router.post('/create-intent', paymentCtrl.createPaymentIntent);
// Example: POST /api/payments/create-intent
// Body: { appointmentId, amount }

// Confirm payment
router.post('/confirm', paymentCtrl.confirmPayment);
// Example: POST /api/payments/confirm
// Body: { paymentIntentId }

// Get payments
router.get('/', paymentCtrl.getPayments);
// Example: GET /api/payments?status=completed

// Get payment by ID
router.get('/:id', paymentCtrl.getPaymentById);
// Example: GET /api/payments/507f1f77bcf86cd799439011

// Refund payment
router.post('/:id/refund', paymentCtrl.refundPayment);
// Example: POST /api/payments/507f1f77bcf86cd799439011/refund

// Revenue stats (admin only)
router.get('/stats', authorize(['admin']), paymentCtrl.getRevenueStats);
// Example: GET /api/payments/stats

module.exports = router;
```

---

## Review Routes
### File: `/server/routes/reviews.js`

```javascript
const express = require('express');
const router = express.Router();
const reviewCtrl = require('../controllers/reviewController');
const { authenticate, authorize } = require('../middleware/auth');

// Get doctor reviews (public)
router.get('/doctor/:doctorId', reviewCtrl.getDoctorReviews);
// Example: GET /api/reviews/doctor/507f1f77bcf86cd799439011?rating=5

router.get('/:id', reviewCtrl.getReviewById);
// Example: GET /api/reviews/507f1f77bcf86cd799439011

router.use(authenticate);

// Create review (patient only)
router.post('/', authorize(['patient']), reviewCtrl.createReview);
// Example: POST /api/reviews
// Body: { doctorId, appointmentId, rating, comment }

// Update review (patient only)
router.put('/:id', authorize(['patient']), reviewCtrl.updateReview);
// Example: PUT /api/reviews/507f1f77bcf86cd799439011
// Body: { rating, comment }

// Delete review (patient only)
router.delete('/:id', authorize(['patient']), reviewCtrl.deleteReview);
// Example: DELETE /api/reviews/507f1f77bcf86cd799439011

// Mark helpful
router.put('/:id/helpful', reviewCtrl.markAsHelpful);
// Example: PUT /api/reviews/507f1f77bcf86cd799439011/helpful

// Get my reviews
router.get('/my-reviews', reviewCtrl.getMyReviews);
// Example: GET /api/reviews/my-reviews

module.exports = router;
```

---

## Notification Routes
### File: `/server/routes/notifications.js`

```javascript
const express = require('express');
const router = express.Router();
const notificationCtrl = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// Get notifications
router.get('/', notificationCtrl.getNotifications);
// Example: GET /api/notifications?unreadOnly=true&limit=50

// Get notification by ID
router.get('/:id', notificationCtrl.getNotificationById);
// Example: GET /api/notifications/507f1f77bcf86cd799439011

// Mark as read
router.put('/:id/read', notificationCtrl.markAsRead);
// Example: PUT /api/notifications/507f1f77bcf86cd799439011/read

// Mark all as read
router.put('/read-all', notificationCtrl.markAllAsRead);
// Example: PUT /api/notifications/read-all

// Delete notification
router.delete('/:id', notificationCtrl.deleteNotification);
// Example: DELETE /api/notifications/507f1f77bcf86cd799439011

// Delete all notifications
router.delete('/', notificationCtrl.deleteAllNotifications);
// Example: DELETE /api/notifications

// Get unread count
router.get('/unread/count', notificationCtrl.getUnreadCount);
// Example: GET /api/notifications/unread/count

// Get by type
router.get('/type/:type', notificationCtrl.getNotificationsByType);
// Example: GET /api/notifications/type/appointment_confirmed

// Preferences
router.get('/preferences', notificationCtrl.getPreferences);
// Example: GET /api/notifications/preferences

router.put('/preferences', notificationCtrl.updatePreferences);
// Example: PUT /api/notifications/preferences
// Body: { appointmentReminders, messageNotifications, ... }

module.exports = router;
```

---

## Admin Routes
### File: `/server/routes/admin.js`

```javascript
const express = require('express');
const router = express.Router();
const adminCtrl = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.use(authorize(['admin']));

// Dashboard
router.get('/stats', adminCtrl.getDashboardStats);
// Example: GET /api/admin/stats

// User management
router.get('/users', adminCtrl.getAllUsers);
// Example: GET /api/admin/users?role=doctor&isVerified=false&search=John

router.delete('/users/:id', adminCtrl.deleteUser);
// Example: DELETE /api/admin/users/507f1f77bcf86cd799439011

// Doctor verification
router.put('/doctors/:id/verify', adminCtrl.verifyDoctor);
// Example: PUT /api/admin/doctors/507f1f77bcf86cd799439011/verify

router.put('/doctors/:id/reject', adminCtrl.rejectDoctor);
// Example: PUT /api/admin/doctors/507f1f77bcf86cd799439011/reject
// Body: { reason }

// Account suspension
router.put('/users/:id/suspend', adminCtrl.suspendUser);
// Example: PUT /api/admin/users/507f1f77bcf86cd799439011/suspend
// Body: { reason, duration }

router.put('/users/:id/unsuspend', adminCtrl.unsuspendUser);
// Example: PUT /api/admin/users/507f1f77bcf86cd799439011/unsuspend

// Analytics
router.get('/analytics/appointments', adminCtrl.getAppointmentAnalytics);
// Example: GET /api/admin/analytics/appointments

router.get('/analytics/revenue', adminCtrl.getRevenueAnalytics);
// Example: GET /api/admin/analytics/revenue

module.exports = router;
```

---

## User Routes
### File: `/server/routes/users.js`

```javascript
const express = require('express');
const router = express.Router();
const userCtrl = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const uploadMiddleware = require('../middleware/upload');

// Public routes
router.get('/public/:id', userCtrl.getPublicProfile);
// Example: GET /api/users/public/507f1f77bcf86cd799439011

router.get('/search', userCtrl.searchUsers);
// Example: GET /api/users/search?query=John&role=doctor

router.use(authenticate);

// Protected routes
router.get('/profile', userCtrl.getCurrentUserProfile);
// Example: GET /api/users/profile

router.put('/profile', userCtrl.updateUserProfile);
// Example: PUT /api/users/profile
// Body: { name, email, phone, bio }

router.post('/avatar', uploadMiddleware.single('avatar'), userCtrl.uploadAvatar);
// Example: POST /api/users/avatar (multipart form data)

router.put('/change-password', userCtrl.changePassword);
// Example: PUT /api/users/change-password
// Body: { currentPassword, newPassword, confirmPassword }

router.get('/:id', userCtrl.getUserById);
// Example: GET /api/users/507f1f77bcf86cd799439011

router.put('/notification-preferences', userCtrl.updateNotificationPreferences);
// Example: PUT /api/users/notification-preferences
// Body: { appointmentReminders, messageNotifications, ... }

router.delete('/account', userCtrl.deleteAccount);
// Example: DELETE /api/users/account
// Body: { password }

module.exports = router;
```

---

## Main Routes File
### File: `/server/routes/index.js`

```javascript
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
```

---

## Server.js Integration
### File: `/server/server.js`

```javascript
const express = require('express');
const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Routes
const routes = require('./routes');
app.use('/api', routes);

// Error handling
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    success: false,
    message: err.message,
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

---

## Summary

✅ 11 Route Files  
✅ 80+ Endpoints  
✅ All Controllers Mapped  
✅ Clear Request/Response Examples  
✅ Authorization Checks Built-In  
✅ Error Handling Included  

Ready to create and test! 🚀

