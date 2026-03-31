# Implementation Guide for Healthcare Dashboard

This guide provides step-by-step instructions for implementing the remaining features.

## 📋 Implementation Roadmap

### Phase 1: Core API Implementation ⭐ (DO THIS FIRST)

#### 1.1 Appointment Management Controller
**File**: `server/controllers/appointmentController.js`

```javascript
// Implement these functions:
- bookAppointment(req, res) // Create new appointment
- getAppointments(req, res) // List user's appointments
- getAppointmentById(req, res) // Get single appointment
- updateAppointmentStatus(req, res) // Confirm/Cancel
- rescheduleAppointment(req, res) // Change date/time
- getUpcomingAppointments(req, res) // Next 7 days
```

**Key Points:**
- Validate doctor exists and is available
- Check appointment slots availability
- Emit socket event `appointment_booked`
- Send confirmation email
- Handle payment status

#### 1.2 Doctor Profile Controller
**File**: `server/controllers/doctorController.js`

```javascript
- getAllDoctors(req, res) // List with filters
- getDoctorById(req, res) // Get profile
- updateDoctorProfile(req, res) // Edit profile
- updateAvailableSlots(req, res) // Manage availability
- getDoctorStats(req, res) // Appointments count, ratings
```

#### 1.3 Patient Profile Controller
**File**: `server/controllers/patientController.js`

```javascript
- getPatientProfile(req, res)
- updatePatientProfile(req, res)
- addMedicalHistory(req, res)
- addAllergy(req, res)
- getHealthDashboard(req, res)
```

#### 1.4 Messaging Controller
**File**: `server/controllers/messageController.js`

```javascript
- getConversations(req, res)
- getMessages(req, res) // By conversation
- sendMessage(req, res) // Create new message
- markAsRead(req, res)
- uploadFile(req, res) // File attachment
```

### Phase 2: Frontend Pages Implementation

#### 2.1 Patient Appointment Booking
**File**: `client/src/pages/patient/BookAppointment.jsx`

**Components Needed:**
- DatePicker for appointment date
- TimeSlotsSelector for available times
- SymptomDescriptionForm
- PaymentModal (Stripe)

**Flow:**
1. Select doctor (from URL param)
2. Choose date and time slot
3. Describe symptoms
4. Process payment
5. Confirm booking

#### 2.2 Doctor Availability Management
**File**: `client/src/pages/doctor/Availability.jsx`

**Features:**
- Weekly calendar view
- Set/update availability slots
- Define consultation duration
- Bulk actions

#### 2.3 Chat Implementation
**File**: `client/src/components/ChatWindow.jsx`

**Features:**
- Message list with timestamps
- Input field with send button
- Typing indicator
- Read receipts
- File upload
- Emoji support

#### 2.4 Dashboard Pages

**Patient Dashboard** - `client/src/pages/patient/Dashboard.jsx`
- Upcoming appointments (next 7 days)
- Recent prescriptions
- Health metrics
- Quick action buttons

**Doctor Dashboard** - `client/src/pages/doctor/Dashboard.jsx`
- Today's appointments
- Patient requests
- Revenue stats
- Ratings/reviews

**Admin Dashboard** - `client/src/pages/admin/Dashboard.jsx`
- Total users/doctors
- Daily appointments
- Revenue overview
- System health

### Phase 3: Advanced Features

#### 3.1 Prescription Management
**Components:**
- PrescriptionForm (for doctors)
- PrescriptionViewer (for patients)
- PDF generation

```javascript
// Server endpoint
POST /api/prescriptions
- appointmentId (required)
- medications array
- diagnosis
- tests array
- followUpDate
```

#### 3.2 Payment Integration
**File**: `server/controllers/paymentController.js`

```javascript
- createPaymentIntent(req, res) // Stripe
- confirmPayment(req, res)
- handleWebhook(req, res) // Stripe webhook
- refundPayment(req, res)
```

**Stripe Setup:**
1. Get test keys from Stripe Dashboard
2. Add to .env (STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET)
3. Use Stripe.js for client-side

#### 3.3 Review System
**File**: `server/controllers/reviewController.js`

```javascript
- submitReview(req, res) // After appointment
- getDoctorReviews(req, res)
- updateReview(req, res)
- deleteReview(req, res)
```

#### 3.4 Video Calls (WebRTC)
**File**: `client/src/components/VideoCallModal.jsx`

**Setup:**
```javascript
// Use Peer.js or direct WebRTC
- getLocalStream() // Camera/mic
- createPeerConnection()
- handleOffer/Answer (via Socket.io)
- handleICECandidate()
```

**STUN/TURN Servers:**
```javascript
iceServers: [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' }
]
```

## 🎯 Quick Implementation Checklist

### Week 1: Core Features
- [ ] Complete appointment CRUD
- [ ] Doctor/Patient profiles
- [ ] Basic messaging
- [ ] Patient appointment page
- [ ] Doctor availability page

### Week 2: Advanced Features
- [ ] Stripe payments
- [ ] Prescriptions
- [ ] Reviews
- [ ] Email notifications
- [ ] Dashboard analytics

### Week 3: Polish & Testing
- [ ] Video calls
- [ ] Admin pages
- [ ] Error handling
- [ ] Unit tests
- [ ] Performance optimization

## 📝 Database Query Examples

### Get Doctor with Appointments
```javascript
const doctor = await DoctorProfile.findById(doctorId)
  .populate('userId', 'name email avatar');

const appointments = await Appointment.find({
  doctorId: userId,
  date: { $gte: new Date() }
}).sort({ date: 1 });
```

### Get Patient's Appointments
```javascript
const appointments = await Appointment.find({
  patientId: userId
})
  .populate('doctorId', 'name specialization')
  .sort({ date: -1 });
```

### Create Message with Conversation
```javascript
let conversation = await Conversation.findOne({
  participants: { $all: [senderId, receiverId] }
});

if (!conversation) {
  conversation = await Conversation.create({
    participants: [senderId, receiverId]
  });
}

const message = await Message.create({
  conversationId: conversation._id,
  senderId,
  receiverId,
  content
});
```

## 🔌 Socket.io Integration Examples

### Client Side
```javascript
import { useSocket } from '../context/SocketContext';

function ChatComponent() {
  const { socket } = useSocket();

  useEffect(() => {
    socket?.on('receive_message', (message) => {
      addMessage(message);
    });

    return () => socket?.off('receive_message');
  }, [socket]);

  const sendMessage = (content) => {
    socket?.emit('new_message', {
      conversationId: id,
      content,
      senderId: user.id
    });
  };
}
```

### Server Side
```javascript
socket.on('new_message', async (data) => {
  const message = await Message.create(data);
  io.to(data.conversationId).emit('receive_message', message);
  
  // Update conversation
  await Conversation.findByIdAndUpdate(data.conversationId, {
    lastMessage: message._id,
    lastMessageAt: new Date()
  });
});
```

## 🧪 Testing Workflow

### Manual Testing Steps

1. **Auth Flow**
   ```
   Register → Verify Email → Login → Reset Password
   ```

2. **Appointment Flow**
   ```
   Patient: Browse Doctors → Book Appointment → Make Payment
   Doctor: View Request → Confirm → Create Prescription
   ```

3. **Chat Flow**
   ```
   Patient: Send Message → Typing Indicator → Read Receipt
   Doctor: Receive → Reply → Notifications
   ```

## 🚨 Error Handling Template

```javascript
// In controllers
try {
  // Your logic
  res.json({
    success: true,
    message: 'Operation successful',
    data: result
  });
} catch (error) {
  logger.error('Error:', error);
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal server error'
  });
}
```

## 🔐 Validation Examples

```javascript
import { validationResult, body } from 'express-validator';

const validateAppointment = [
  body('doctorId').isMongoId().withMessage('Invalid doctor ID'),
  body('date').isISO8601().withMessage('Invalid date'),
  body('time').matches(/^\d{2}:\d{2}$/).withMessage('Invalid time format'),
  body('type').isIn(['in-person', 'video', 'phone']).withMessage('Invalid type')
];

// In route handler
const errors = validationResult(req);
if (!errors.isEmpty()) {
  return res.status(400).json({ success: false, errors: errors.array() });
}
```

## 📚 Recommended Reading

- Mongoose Query Optimization: https://mongoosejs.com/docs/api/query.html
- Socket.io Best Practices: https://socket.io/docs/v4/socket-io-best-practices/
- Stripe API: https://stripe.com/docs/api
- WebRTC Guide: https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API
- React Query: https://tanstack.com/query/latest

## 💡 Pro Tips

1. **Pagination**: Always paginate list endpoints
   ```javascript
   const page = req.query.page || 1;
   const limit = 10;
   const skip = (page - 1) * limit;
   ```

2. **Caching**: Cache doctor list, specializations
   ```javascript
   const doctors = await redis.get('doctors:list') 
     || await Doctor.find();
   ```

3. **Rate Limiting**: Implement for auth endpoints
   ```javascript
   const rateLimit = require('express-rate-limit');
   ```

4. **Logging**: Log important events
   ```javascript
   logger.info(`Appointment created: ${appointmentId}`);
   ```

5. **Validation**: Always validate on both sides
   - Frontend: Quick feedback
   - Backend: Security

---

**Happy implementing!** 🚀
