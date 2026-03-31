# 🔧 Backend Controllers - Quick Reference

## Controller Functions Overview

### appointmentController.js (7 functions)

```javascript
✅ bookAppointment()              // POST /api/appointments
   - Create new appointment
   - Check slot availability
   - Send notifications
   - Create doctor notification

✅ getAppointments()              // GET /api/appointments
   - Fetch user appointments
   - Filter by status
   - Populate doctor/patient details

✅ updateAppointmentStatus()      // PUT /api/appointments/:id
   - Change appointment status
   - Send notifications
   - Update appointment notes

✅ getUpcomingAppointments()      // GET /api/appointments/upcoming
   - Get next 10 appointments
   - Filter by date >= today
   - Populate user details

✅ getAppointmentById()           // GET /api/appointments/:id
   - Get single appointment
   - Populate all details
   - Get prescription if exists

✅ rescheduleAppointment()        // PUT /api/appointments/:id/reschedule
   - Check new slot availability
   - Update appointment date/time
   - Notify doctor

✅ cancelAppointment()            // DELETE /api/appointments/:id
   - Set status to cancelled
   - Send notifications
   - Handle refunds
```

---

### doctorController.js (8 functions)

```javascript
✅ getAllDoctors()                // GET /api/doctors
   - List all verified doctors
   - Filter by specialization
   - Filter by experience, rating
   - Populate doctor profiles

✅ getDoctorById()                // GET /api/doctors/:id
   - Get single doctor details
   - Populate profile and reviews
   - Get ratings and reviews

✅ updateDoctorProfile()          // PUT /api/doctors/profile
   - Update specialization
   - Update fees and qualifications
   - Update bio

✅ updateAvailableSlots()         // PUT /api/doctors/slots
   - Set available time slots
   - Define working hours
   - Save to profile

✅ getDoctorStats()               // GET /api/doctors/stats
   - Total appointments count
   - Completed appointments
   - Upcoming appointments
   - Average rating and reviews
   - Total patients seen

✅ getDoctorReviews()             // GET /api/doctors/:id/reviews
   - Get all reviews for doctor
   - Populate patient info
   - Sort by recent/rating

✅ getDoctorPatients()            // GET /api/doctors/patients
   - Get list of unique patients
   - Get from completed appointments
   - Populate patient details

✅ getDoctorEarnings()            // GET /api/doctors/earnings
   - Calculate total earnings
   - Filter by month
   - Get average per appointment
```

---

### patientController.js (8 functions)

```javascript
✅ getPatientProfile()            // GET /api/patients/profile
   - Get patient health info
   - Get blood type, medical history
   - Get allergies, emergency contact

✅ updatePatientProfile()         // PUT /api/patients/profile
   - Update date of birth
   - Update gender, blood type
   - Update emergency contact

✅ addMedicalHistory()            // POST /api/patients/medical-history
   - Add medical condition
   - Record diagnosis and treatment
   - Set start/end dates

✅ addAllergy()                   // POST /api/patients/allergies
   - Add allergen to profile
   - Set severity level
   - Record reaction info

✅ getHealthDashboard()           // GET /api/patients/dashboard
   - Get upcoming appointments
   - Get recent appointments
   - Get medical history
   - Get allergies summary
   - Get total appointments

✅ getPatientAppointments()       // GET /api/patients/appointments
   - Get all patient appointments
   - Filter by status
   - Sort by date
   - Populate doctor details

✅ removeMedicalHistory()         // DELETE /api/patients/medical-history/:id
   - Delete medical history entry
   - Remove from array
   - Save updated profile

✅ removeAllergy()                // DELETE /api/patients/allergies/:id
   - Remove allergy from list
   - Delete from array
   - Save updated profile
```

---

### messageController.js (9 functions)

```javascript
✅ createConversation()           // POST /api/messages/conversation
   - Start new chat
   - Create conversation document
   - Add both participants
   - Check if exists already

✅ getConversations()             // GET /api/messages/conversations
   - Get all user conversations
   - Populate participants
   - Include last message
   - Sort by recent

✅ getMessages()                  // GET /api/messages/conversation/:id
   - Get messages with pagination
   - Limit 50 per request
   - Skip for pagination
   - Populate sender info

✅ sendMessage()                  // POST /api/messages
   - Create new message
   - Check authorization
   - Update conversation last message
   - Handle attachments

✅ markMessagesAsRead()           // PUT /api/messages/mark-read
   - Mark all unread as read
   - Set read timestamp
   - Exclude own messages

✅ uploadMessageFile()            // POST /api/messages/upload
   - Upload file to Cloudinary
   - Return secure URL
   - Get file type and name

✅ deleteMessage()                // DELETE /api/messages/:id
   - Delete single message
   - Check authorization
   - Remove from database

✅ getUnreadCount()               // GET /api/messages/unread-count
   - Count unread messages
   - Loop through conversations
   - Return total unread

✅ searchMessages()               // GET /api/messages/search
   - Search message text
   - Optional conversation filter
   - Regex search with pagination
```

---

### prescriptionController.js (7 functions)

```javascript
✅ createPrescription()           // POST /api/prescriptions
   - Create new prescription
   - Verify doctor owns appointment
   - Add medications array
   - Create patient notification

✅ getPrescriptions()             // GET /api/prescriptions
   - Get prescriptions for user
   - Filter by role (patient/doctor)
   - Populate doctor and patient
   - Sort by date

✅ getPrescriptionById()          // GET /api/prescriptions/:id
   - Get single prescription
   - Populate all details
   - Check authorization

✅ updatePrescription()           // PUT /api/prescriptions/:id
   - Update medications
   - Update instructions
   - Update diagnosis
   - Update follow-up date

✅ deletePrescription()           // DELETE /api/prescriptions/:id
   - Delete prescription
   - Check doctor authorization
   - Remove from database

✅ getPrescriptionForAppointment() // GET /api/prescriptions/appointment/:id
   - Get prescription for appointment
   - Populate doctor and patient
   - Check if exists

✅ generatePrescriptionPDF()      // GET /api/prescriptions/:id/pdf
   - Generate HTML prescription
   - Format with patient/doctor info
   - Return as downloadable file
```

---

### paymentController.js (7 functions)

```javascript
✅ createPaymentIntent()          // POST /api/payments/create-intent
   - Create Stripe payment intent
   - Convert amount to cents
   - Add appointment metadata
   - Create payment record

✅ confirmPayment()               // POST /api/payments/confirm
   - Retrieve Stripe payment intent
   - Check if succeeded
   - Update payment record
   - Set appointment paid

✅ getPayments()                  // GET /api/payments
   - Get payment history
   - Filter by status
   - Populate appointment
   - Sort by date

✅ getPaymentById()               // GET /api/payments/:id
   - Get single payment
   - Populate appointment
   - Check authorization

✅ refundPayment()                // POST /api/payments/:id/refund
   - Process refund with Stripe
   - Update payment status
   - Reset appointment paid status
   - Create refund notification

✅ handleStripeWebhook()          // POST /api/payments/webhook
   - Handle payment_intent.succeeded
   - Handle payment_intent.payment_failed
   - Handle charge.refunded events
   - Update database accordingly

✅ getRevenueStats()              // GET /api/payments/stats
   - Get total revenue
   - Group by month
   - Get count per month
   - Last 12 months data
```

---

### reviewController.js (7 functions)

```javascript
✅ createReview()                 // POST /api/reviews
   - Create doctor review
   - Validate 1-5 rating
   - Check not already reviewed
   - Update doctor average rating

✅ getDoctorReviews()             // GET /api/reviews/doctor/:id
   - Get all doctor reviews
   - Filter by rating if needed
   - Sort options
   - Calculate statistics
   - Rating distribution

✅ getReviewById()                // GET /api/reviews/:id
   - Get single review
   - Populate doctor and patient
   - Include helpful count

✅ updateReview()                 // PUT /api/reviews/:id
   - Update rating and comment
   - Recalculate doctor rating
   - Check authorization

✅ deleteReview()                 // DELETE /api/reviews/:id
   - Delete review
   - Recalculate doctor rating
   - Check authorization

✅ markAsHelpful()                // PUT /api/reviews/:id/helpful
   - Increment helpful counter
   - Return updated review

✅ getMyReviews()                 // GET /api/reviews/my-reviews
   - Get user's submitted reviews
   - Populate doctor info
   - Sort by recent
```

---

### notificationController.js (10 functions)

```javascript
✅ getNotifications()             // GET /api/notifications
   - Get user notifications
   - Filter unread only option
   - Pagination support
   - Return unread count

✅ getNotificationById()          // GET /api/notifications/:id
   - Get single notification
   - Check authorization
   - Return full details

✅ markAsRead()                   // PUT /api/notifications/:id/read
   - Mark notification read
   - Set read timestamp
   - Return updated

✅ markAllAsRead()                // PUT /api/notifications/read-all
   - Mark all unread as read
   - Set timestamps
   - Return modified count

✅ deleteNotification()           // DELETE /api/notifications/:id
   - Delete single notification
   - Remove from database

✅ deleteAllNotifications()       // DELETE /api/notifications
   - Delete all notifications
   - Return deleted count

✅ getUnreadCount()               // GET /api/notifications/unread/count
   - Count unread notifications
   - Return count only

✅ createNotification()           // Internal function
   - Create notification programmatically
   - Called by other controllers

✅ getNotificationsByType()       // GET /api/notifications/type/:type
   - Get notifications by type
   - Filter appointment, payment, etc.

✅ getPreferences()               // GET /api/notifications/preferences
   - Get notification settings
   - Return user preferences
```

---

### adminController.js (9 functions)

```javascript
✅ getDashboardStats()            // GET /api/admin/stats
   - Total users, doctors, patients
   - Verified doctors count
   - Total and completed appointments
   - Upcoming appointments
   - Total revenue
   - This month revenue
   - Average rating

✅ getAllUsers()                  // GET /api/admin/users
   - List all users
   - Filter by role
   - Filter by verified status
   - Search by name/email

✅ verifyDoctor()                 // PUT /api/admin/doctors/:id/verify
   - Mark doctor as verified
   - Set verified timestamp
   - Enable in system

✅ rejectDoctor()                 // PUT /api/admin/doctors/:id/reject
   - Reject doctor registration
   - Set rejection reason
   - Disable account

✅ suspendUser()                  // PUT /api/admin/users/:id/suspend
   - Suspend user account
   - Set suspension reason
   - Set suspension duration
   - Calculate end date

✅ unsuspendUser()                // PUT /api/admin/users/:id/unsuspend
   - Remove suspension
   - Clear suspension data
   - Reactivate account

✅ getAppointmentAnalytics()      // GET /api/admin/analytics/appointments
   - Appointments by status
   - Appointments per day (30 days)
   - Top doctors by appointment count

✅ getRevenueAnalytics()          // GET /api/admin/analytics/revenue
   - Revenue per month (12 months)
   - Payment method breakdown
   - Trend analysis

✅ deleteUser()                   // DELETE /api/admin/users/:id
   - Delete user account
   - Admin only
   - Remove all data
```

---

### userController.js (9 functions)

```javascript
✅ getCurrentUserProfile()        // GET /api/users/profile
   - Get own user profile
   - Populate doctor/patient profile
   - Get all details

✅ updateUserProfile()            // PUT /api/users/profile
   - Update name, email, phone
   - Check email uniqueness
   - Save changes

✅ uploadAvatar()                 // POST /api/users/avatar
   - Upload profile picture
   - Send to Cloudinary
   - Update user avatar URL

✅ changePassword()               // PUT /api/users/change-password
   - Verify current password
   - Validate new password
   - Hash and save
   - Confirm match

✅ getUserById()                  // GET /api/users/:id
   - Get other user profile
   - Populate profiles
   - Public information

✅ searchUsers()                  // GET /api/users/search
   - Search by name/email
   - Filter by role
   - Return limited results

✅ deleteAccount()                // DELETE /api/users/account
   - Delete own account
   - Verify password
   - Remove from system

✅ getPublicProfile()             // GET /api/users/public/:id
   - Get public profile only
   - Name, avatar, role, bio
   - Doctor specialization for doctors

✅ updateNotificationPreferences() // PUT /api/users/notification-preferences
   - Update notification settings
   - Save user preferences
```

---

## API Response Format

All controllers follow this standard response:

### Success Response
```javascript
{
  success: true,
  message: "Operation completed",
  data: { /* returned data */ }
}
```

### Error Response
```javascript
{
  success: false,
  message: "Error description",
  error: "Error details"
}
```

### Status Codes Used
- 200: Success
- 201: Created
- 400: Bad Request
- 403: Forbidden
- 404: Not Found
- 500: Server Error

---

## Authorization Checks

Each controller checks:
- ✅ User authentication (JWT token)
- ✅ User role (patient/doctor/admin)
- ✅ Resource ownership
- ✅ Admin privileges

---

## Error Handling

All controllers:
- ✅ Try-catch blocks
- ✅ Detailed error messages
- ✅ Proper status codes
- ✅ Logging with Winston
- ✅ Validation errors

---

## Dependencies Used in Controllers

```javascript
// Models
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Message = require("../models/Message");
const Prescription = require("../models/Prescription");
const Payment = require("../models/Payment");
const Review = require("../models/Review");
const Notification = require("../models/Notification");

// Utils
const { sendEmail } = require("../utils/email");
const { uploadToCloudinary } = require("../utils/cloudinary");
const logger = require("../utils/logger");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
```

---

## Performance Optimizations

✅ Database indexing  
✅ Pagination support  
✅ Query optimization with .populate()  
✅ Efficient filtering  
✅ Response compression  
✅ Request validation  
✅ Error handling to prevent crashes  

---

## Testing with Postman

Create a collection with endpoints:

```
GET     /api/doctors
POST    /api/appointments
GET     /api/appointments
PUT     /api/appointments/:id
POST    /api/messages/conversation
POST    /api/messages
GET     /api/prescriptions
POST    /api/payments/create-intent
POST    /api/reviews
GET     /api/admin/stats
```

---

## Summary

- **10 Controllers**
- **80+ Functions**
- **80+ Endpoints**
- **Production Ready**
- **Fully Documented**
- **Security Built-In**
- **Error Handling Complete**

All controllers are ready to be integrated with routes!

---

