# 🧪 API Testing & Deployment Guide

## Complete Testing Roadmap for Healthcare Dashboard

---

## Phase 1: Environment Setup (30 minutes)

### 1.1 Backend Setup
```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create .env file with:
# PORT=5000
# MONGO_URI=mongodb://localhost:27017/healthcare-dashboard
# JWT_SECRET=your-secret-key
# STRIPE_SECRET_KEY=your-stripe-key
# CLOUDINARY_NAME=your-cloudinary-name
# CLOUDINARY_API_KEY=your-api-key
# CLOUDINARY_API_SECRET=your-secret
# EMAIL_USER=your-email@gmail.com
# EMAIL_PASS=your-app-password

# Start server
npm run dev
```

### 1.2 Frontend Setup
```bash
# Navigate to client directory
cd client

# Install dependencies
npm install

# Create .env file with:
# VITE_API_URL=http://localhost:5000

# Start dev server
npm run dev
```

### 1.3 MongoDB Setup
```bash
# Start MongoDB (if local)
mongod

# Or use MongoDB Atlas (cloud)
# Update MONGO_URI in .env
```

---

## Phase 2: Postman Testing (2 hours)

### 2.1 Import Postman Collection
1. Open Postman
2. Click "Import" → Choose `Healthcare_API_Collection.postman_collection.json`
3. Set variables:
   - `baseUrl`: `localhost:5000`
   - `token`: (will be populated after login)

### 2.2 Authentication Flow (Critical)
**Order of execution:**

1. **Register Test Account**
   - Endpoint: `POST /api/auth/register`
   - Body:
     ```json
     {
       "name": "Test Patient",
       "email": "test@example.com",
       "password": "test123456",
       "role": "patient"
     }
     ```
   - Expected: 201 status with token

2. **Login Test Account**
   - Endpoint: `POST /api/auth/login`
   - Body:
     ```json
     {
       "email": "test@example.com",
       "password": "test123456"
     }
     ```
   - Expected: 200 status with token
   - **Action**: Copy token → Set as `{{token}}` variable

### 2.3 Doctor Account (For Doctor-Specific Testing)
```bash
# Register as doctor
POST /api/auth/register
{
  "name": "Test Doctor",
  "email": "doctor@example.com",
  "password": "test123456",
  "role": "doctor",
  "specialization": "Cardiology",
  "experience": 5,
  "qualifications": "MD, FACC",
  "fees": 100
}
```

### 2.4 Test Each Endpoint Category

#### Appointments (7 endpoints)
- [ ] Book Appointment - POST /api/appointments
- [ ] Get My Appointments - GET /api/appointments
- [ ] Get Appointment By ID - GET /api/appointments/{id}
- [ ] Update Status - PUT /api/appointments/{id}
- [ ] Get Upcoming - GET /api/appointments/upcoming
- [ ] Reschedule - PUT /api/appointments/{id}/reschedule
- [ ] Cancel - DELETE /api/appointments/{id}

#### Doctors (8 endpoints)
- [ ] Get All Doctors - GET /api/doctors
- [ ] Get Doctor By ID - GET /api/doctors/{id}
- [ ] Update Doctor Profile - PUT /api/doctors/profile
- [ ] Update Slots - PUT /api/doctors/slots
- [ ] Get Doctor Stats - GET /api/doctors/stats
- [ ] Get Reviews - GET /api/doctors/{id}/reviews
- [ ] Get Patients - GET /api/doctors/patients
- [ ] Get Earnings - GET /api/doctors/earnings

#### Patients (8 endpoints)
- [ ] Get Profile - GET /api/patients/profile
- [ ] Update Profile - PUT /api/patients/profile
- [ ] Add Medical History - POST /api/patients/medical-history
- [ ] Add Allergy - POST /api/patients/allergies
- [ ] Get Health Dashboard - GET /api/patients/dashboard
- [ ] Get Appointments - GET /api/patients/appointments
- [ ] Remove History - DELETE /api/patients/medical-history/{id}
- [ ] Remove Allergy - DELETE /api/patients/allergies/{id}

#### Messages (9 endpoints)
- [ ] Create Conversation - POST /api/messages/conversation
- [ ] Get Conversations - GET /api/messages/conversations
- [ ] Get Messages - GET /api/messages/conversation/{id}
- [ ] Send Message - POST /api/messages
- [ ] Mark Read - PUT /api/messages/mark-read
- [ ] Get Unread Count - GET /api/messages/unread-count
- [ ] Delete Message - DELETE /api/messages/{id}
- [ ] Upload File - POST /api/messages/upload
- [ ] Search Messages - GET /api/messages/search

#### Prescriptions (7 endpoints)
- [ ] Create - POST /api/prescriptions
- [ ] Get All - GET /api/prescriptions
- [ ] Get By ID - GET /api/prescriptions/{id}
- [ ] Update - PUT /api/prescriptions/{id}
- [ ] Delete - DELETE /api/prescriptions/{id}
- [ ] Get by Appointment - GET /api/prescriptions/appointment/{id}
- [ ] Generate PDF - GET /api/prescriptions/{id}/pdf

#### Payments (7 endpoints)
- [ ] Create Payment Intent - POST /api/payments/create-intent
- [ ] Confirm Payment - POST /api/payments/confirm
- [ ] Get Payments - GET /api/payments
- [ ] Get Payment By ID - GET /api/payments/{id}
- [ ] Refund - POST /api/payments/{id}/refund
- [ ] Revenue Stats - GET /api/payments/stats
- [ ] Webhook - POST /api/payments/webhook

#### Reviews (7 endpoints)
- [ ] Create Review - POST /api/reviews
- [ ] Get Doctor Reviews - GET /api/reviews/doctor/{id}
- [ ] Get Review By ID - GET /api/reviews/{id}
- [ ] Update Review - PUT /api/reviews/{id}
- [ ] Delete Review - DELETE /api/reviews/{id}
- [ ] Mark Helpful - PUT /api/reviews/{id}/helpful
- [ ] Get My Reviews - GET /api/reviews/my-reviews

#### Notifications (10 endpoints)
- [ ] Get Notifications - GET /api/notifications
- [ ] Get By ID - GET /api/notifications/{id}
- [ ] Mark as Read - PUT /api/notifications/{id}/read
- [ ] Mark All Read - PUT /api/notifications/read-all
- [ ] Delete - DELETE /api/notifications/{id}
- [ ] Delete All - DELETE /api/notifications
- [ ] Unread Count - GET /api/notifications/unread/count
- [ ] Get by Type - GET /api/notifications/type/{type}
- [ ] Get Preferences - GET /api/notifications/preferences
- [ ] Update Preferences - PUT /api/notifications/preferences

#### Admin (9 endpoints)
- [ ] Dashboard Stats - GET /api/admin/stats
- [ ] Get All Users - GET /api/admin/users
- [ ] Verify Doctor - PUT /api/admin/doctors/{id}/verify
- [ ] Reject Doctor - PUT /api/admin/doctors/{id}/reject
- [ ] Suspend User - PUT /api/admin/users/{id}/suspend
- [ ] Unsuspend User - PUT /api/admin/users/{id}/unsuspend
- [ ] Appointment Analytics - GET /api/admin/analytics/appointments
- [ ] Revenue Analytics - GET /api/admin/analytics/revenue
- [ ] Delete User - DELETE /api/admin/users/{id}

#### Users (9 endpoints)
- [ ] Get Profile - GET /api/users/profile
- [ ] Update Profile - PUT /api/users/profile
- [ ] Upload Avatar - POST /api/users/avatar
- [ ] Change Password - PUT /api/users/change-password
- [ ] Get User By ID - GET /api/users/{id}
- [ ] Search Users - GET /api/users/search
- [ ] Get Public Profile - GET /api/users/public/{id}
- [ ] Delete Account - DELETE /api/users/account
- [ ] Update Preferences - PUT /api/users/notification-preferences

---

## Phase 3: Frontend Integration (4 hours)

### 3.1 Wire API Services
```javascript
// Update client/src/services/appointmentService.js
export const appointmentService = {
  bookAppointment: (data) => {
    return fetch('http://localhost:5000/api/appointments', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data)
    }).then(res => res.json());
  },
  
  getAppointments: () => {
    return fetch('http://localhost:5000/api/appointments', {
      headers: authHeaders()
    }).then(res => res.json());
  }
  
  // ... other methods
};
```

### 3.2 Connect Page Components
```javascript
// client/src/pages/patient/BookAppointment.jsx
import { appointmentService } from '../../services/appointmentService';

// Use in useEffect and handlers
```

### 3.3 Test Each Page Flow
1. Navigate to page
2. Fill form
3. Submit
4. Verify data appears correctly
5. Check Postman that API was called

---

## Phase 4: Error Handling & Validation (2 hours)

### 4.1 Client-Side Validation
```javascript
// Validate before submitting
const validateForm = (data) => {
  if (!data.email || !data.email.includes('@')) {
    return 'Invalid email';
  }
  if (data.password?.length < 6) {
    return 'Password too short';
  }
  return null;
};
```

### 4.2 Error Display
```javascript
// Show error to user
if (error) {
  return <Alert type="error" message={error} />;
}
```

### 4.3 Test Error Cases
- [ ] Invalid email format
- [ ] Weak password
- [ ] Duplicate email
- [ ] Missing required fields
- [ ] Unauthorized access
- [ ] Server errors (500)

---

## Phase 5: Payment Integration (3 hours)

### 5.1 Stripe Setup
```javascript
// Add to .env
VITE_STRIPE_PUBLIC_KEY=pk_test_...

// Import Stripe
import { loadStripe } from '@stripe/js';
const stripe = await loadStripe(process.env.VITE_STRIPE_PUBLIC_KEY);
```

### 5.2 Payment Flow
1. User books appointment
2. Clicks "Pay Now"
3. Creates payment intent via API
4. Shows Stripe checkout
5. Confirms payment
6. Updates appointment status

### 5.3 Test Payment
```bash
# Use Stripe test cards
# Success: 4242 4242 4242 4242
# Decline: 4000 0000 0000 0002
# 3D Secure: 4000 0025 0000 3155
```

---

## Phase 6: Real-Time Features (2 hours)

### 6.1 Socket.io Setup
```javascript
// client/src/context/SocketContext.jsx
import io from 'socket.io-client';

const socket = io('http://localhost:5000');

// Listen for events
socket.on('new_message', (data) => {
  setMessages(prev => [...prev, data]);
});
```

### 6.2 Test Chat
1. Open 2 browser windows (different users)
2. Send message from window 1
3. Verify appears in window 2 in real-time
4. Test read receipts

### 6.3 Test Notifications
1. Create appointment as patient
2. Verify notification appears in real-time
3. Mark as read
4. Verify status updates

---

## Phase 7: Production Deployment (1 day)

### 7.1 Environment Variables
```bash
# Production .env
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=your-strong-secret-key
STRIPE_SECRET_KEY=sk_live_...
CLIENT_URL=https://yourdomain.com
```

### 7.2 Build Frontend
```bash
cd client
npm run build
# Creates dist/ folder for deployment
```

### 7.3 Deploy Backend
```bash
# Option 1: Heroku
heroku create healthcare-dashboard
git push heroku main

# Option 2: AWS/DigitalOcean
# Upload to server and run: npm start
```

### 7.4 Deploy Frontend
```bash
# Option 1: Vercel
npm install -g vercel
vercel

# Option 2: Netlify
# Connect GitHub repo
# Auto-deploys on push
```

### 7.5 Setup HTTPS
```bash
# Get SSL certificate
# Update NODE_URL to https://
# Update API_URL to https://
```

---

## Testing Checklist

### API Testing
- [ ] All 80+ endpoints tested
- [ ] Authorization working
- [ ] Error handling working
- [ ] Database updates verified
- [ ] Email notifications sent

### Frontend Testing
- [ ] All pages load
- [ ] Forms submit correctly
- [ ] API data displays
- [ ] Responsive design works
- [ ] No console errors

### Integration Testing
- [ ] Patient booking flow
- [ ] Doctor approval flow
- [ ] Payment processing
- [ ] Chat functionality
- [ ] Notifications real-time

### Security Testing
- [ ] JWT validation
- [ ] Password hashing
- [ ] SQL injection prevention
- [ ] CORS properly set
- [ ] Environment variables secured

### Performance Testing
- [ ] API response time < 200ms
- [ ] Page load time < 3s
- [ ] Database queries optimized
- [ ] No memory leaks
- [ ] Handles 100+ concurrent users

---

## Common Issues & Solutions

### Issue: CORS Error
```
Solution: Add to server.js:
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

### Issue: 401 Unauthorized
```
Solution: 
1. Login first
2. Copy token from response
3. Add to Authorization header
4. Format: Bearer <token>
```

### Issue: Payment Fails
```
Solution:
1. Check Stripe API keys
2. Verify test mode vs live
3. Check card details (test cards)
4. Review Stripe dashboard for errors
```

### Issue: Messages Not Real-Time
```
Solution:
1. Verify Socket.io connected
2. Check console for connection errors
3. Verify rooms joined
4. Reload page
```

---

## Performance Optimization

### Backend
- [ ] Enable database indexing
- [ ] Implement caching (Redis)
- [ ] Use pagination for lists
- [ ] Optimize queries
- [ ] Enable gzip compression

### Frontend
- [ ] Code splitting with Vite
- [ ] Lazy load images
- [ ] Minimize dependencies
- [ ] Use React.memo for components
- [ ] Enable service workers

### Database
- [ ] Index frequently queried fields
- [ ] Archive old records
- [ ] Use lean() in queries
- [ ] Implement connection pooling
- [ ] Monitor slow queries

---

## Monitoring & Logging

### Backend Logging
```javascript
// Using Winston (already configured)
logger.error('Error message', error);
logger.info('Info message');
logger.warn('Warning message');
```

### Frontend Logging
```javascript
// Enable debug mode
localStorage.setItem('DEBUG', '*');

// View in console
console.log('Debug info');
```

### Monitoring Tools
- MongoDB Atlas Monitoring
- Stripe Dashboard
- Cloudinary Analytics
- AWS CloudWatch (if deployed)
- Sentry for error tracking

---

## Maintenance Checklist

### Weekly
- [ ] Check error logs
- [ ] Review failed payments
- [ ] Verify backups
- [ ] Monitor API response times
- [ ] Check user feedback

### Monthly
- [ ] Update dependencies
- [ ] Analyze user data
- [ ] Optimize slow queries
- [ ] Review security logs
- [ ] Plan new features

### Quarterly
- [ ] Security audit
- [ ] Database optimization
- [ ] Infrastructure scaling
- [ ] Feature releases
- [ ] User training

---

## Success Metrics

✅ **All 80+ endpoints working**  
✅ **API response time < 200ms**  
✅ **99.9% uptime**  
✅ **< 1% error rate**  
✅ **Real-time notifications working**  
✅ **Payments processing successfully**  
✅ **Database optimized**  
✅ **Security audit passed**  
✅ **User feedback positive**  
✅ **Ready for production**  

---

**Total Testing Time**: ~12 hours  
**Deployment Time**: ~4 hours  
**Total**: ~16 hours to production

Ready to launch! 🚀

