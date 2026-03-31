# Healthcare Appointment Dashboard - MERN Stack

A comprehensive full-stack healthcare management system built with MongoDB, Express.js, React.js (Vite), Node.js, and Socket.io for real-time features.

## 🏗️ Project Structure

```
healthcare-dashboard/
├── client/                  # React + Vite Frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components (auth, patient, doctor, admin)
│   │   ├── context/         # React context (Socket.io)
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API service files
│   │   ├── store/           # Zustand stores (auth, notification, chat, appointment)
│   │   ├── utils/           # Helper utilities
│   │   ├── App.jsx          # Main app component
│   │   └── main.jsx         # Entry point
│   ├── public/              # Static files
│   ├── index.html           # HTML template
│   ├── package.json         # Frontend dependencies
│   ├── vite.config.js       # Vite configuration
│   ├── tailwind.config.js   # Tailwind CSS config
│   └── .env                 # Environment variables
│
└── server/                  # Node.js + Express Backend
    ├── config/
    │   └── db.js            # MongoDB connection
    ├── models/              # Mongoose schemas
    │   ├── User.js
    │   ├── DoctorProfile.js
    │   ├── PatientProfile.js
    │   ├── Appointment.js
    │   ├── Message.js
    │   ├── Conversation.js
    │   ├── Notification.js
    │   ├── Prescription.js
    │   ├── Review.js
    │   └── Payment.js
    ├── controllers/         # Business logic
    │   └── authController.js (template)
    ├── routes/              # API endpoints
    │   ├── auth.js
    │   ├── users.js
    │   ├── doctors.js
    │   ├── patients.js
    │   ├── appointments.js
    │   ├── messages.js
    │   ├── notifications.js
    │   ├── prescriptions.js
    │   ├── reviews.js
    │   ├── payments.js
    │   └── admin.js
    ├── middleware/
    │   ├── auth.js          # JWT & role-based auth
    │   └── upload.js        # Multer file uploads
    ├── socket/
    │   └── index.js         # Socket.io event handlers
    ├── utils/
    │   ├── jwt.js           # JWT utilities
    │   ├── email.js         # Email service (Nodemailer)
    │   ├── cloudinary.js    # File upload service
    │   ├── logger.js        # Winston logger
    │   └── scheduler.js     # Node-cron jobs
    ├── server.js            # Server entry point
    ├── package.json         # Backend dependencies
    ├── .env                 # Environment variables
    └── .gitignore

├── .gitignore              # Root gitignore
└── README.md               # This file
```

## 🚀 Features

### Authentication & Authorization
- ✅ User registration (Patient/Doctor/Admin roles)
- ✅ Email verification
- ✅ Login/Logout with JWT tokens
- ✅ Refresh token mechanism
- ✅ Password reset flow
- ✅ Role-based access control

### Patient Features
- 📅 Book appointments with doctors
- 👨‍⚕️ Browse and filter doctors by specialization
- 📝 View/manage appointment history
- 💬 Real-time messaging with doctors
- 📋 View and download prescriptions
- ⭐ Submit reviews and ratings
- 🔔 Receive appointment reminders
- 📊 Personal health dashboard

### Doctor Features
- 📊 Dashboard with appointment statistics
- 🗓️ Manage availability and time slots
- 👥 View list of patients
- 📝 Create prescriptions
- 💬 Real-time messaging with patients
- 💰 View earnings and payment history
- ⭐ Track patient reviews
- 📱 Video consultation capabilities (WebRTC)

### Admin Features
- 👥 Manage all users
- 📅 Monitor all appointments
- 📊 View platform analytics and reports
- 🔧 System configuration

### Real-time Features
- 💬 Live chat with read receipts
- 🔔 Real-time notifications
- 👁️ Online/offline user status
- ⏰ Appointment reminders (24 hours before)
- 📞 Video call signaling (WebRTC)

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router v6** - Client-side routing
- **TanStack React Query** - Server state management
- **Zustand** - Client state management
- **Socket.io-client** - Real-time communication
- **Axios** - HTTP client
- **Stripe Elements** - Payment processing
- **Recharts** - Data visualization
- **date-fns** - Date utilities
- **React Hot Toast** - Toast notifications
- **Lucide Icons** - Icon library

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM
- **Socket.io** - Real-time communication
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Nodemailer** - Email service
- **Cloudinary** - Image storage
- **Stripe** - Payment processing
- **node-cron** - Task scheduling
- **Morgan** - HTTP logging
- **Winston** - Application logging
- **Multer** - File upload handling

## 📋 Prerequisites

- Node.js >= 16.x
- npm or yarn
- MongoDB (local or cloud: MongoDB Atlas)
- Stripe account (for payments)
- Cloudinary account (for file uploads)
- Gmail/Email service for Nodemailer

## ⚙️ Installation & Setup

### 1. Clone & Setup Directory

```bash
cd "Healthcare Appointment Dashboard"
```

### 2. Backend Setup

```bash
cd server
npm install
```

**Configure Environment Variables** (`.env`):
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/healthcare-dashboard
JWT_SECRET=your_super_secret_jwt_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_key
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:5173
```

**Start MongoDB** (if local):
```bash
mongod
```

**Start Server**:
```bash
npm run dev
```

Server runs on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd ../client
npm install
```

**Configure Environment Variables** (`.env`):
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_STRIPE_PUBLIC_KEY=pk_test_your_key
```

**Start Frontend**:
```bash
npm run dev
```

Frontend runs on `http://localhost:5173`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh-token` - Refresh access token
- `POST /api/auth/verify-email` - Verify email
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/avatar` - Upload avatar

### Doctors
- `GET /api/doctors` - List all doctors (with filters)
- `GET /api/doctors/:id` - Get doctor profile
- `POST /api/doctors/slots` - Update availability slots
- `GET /api/doctors/stats` - Get doctor statistics

### Appointments
- `POST /api/appointments` - Book appointment
- `GET /api/appointments` - List user's appointments
- `PUT /api/appointments/:id` - Update appointment status
- `GET /api/appointments/:id` - Get appointment details

### Messages
- `GET /api/messages/conversations` - List conversations
- `POST /api/messages/send` - Send message
- `GET /api/messages` - Get conversation messages
- `PUT /api/messages/:id/read` - Mark message as read

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `GET /api/notifications/unread-count` - Get unread count

### Prescriptions
- `POST /api/prescriptions` - Create prescription
- `GET /api/prescriptions` - List prescriptions
- `GET /api/prescriptions/:id` - Get prescription details
- `GET /api/prescriptions/:id/pdf` - Download PDF

### Payments
- `POST /api/payments/payment-intent` - Create Stripe payment intent
- `POST /api/payments/confirm` - Confirm payment
- `GET /api/payments/history` - Payment history

### Reviews
- `POST /api/reviews` - Submit review
- `GET /api/reviews/doctor/:id` - Get doctor reviews

### Admin
- `GET /api/admin/users` - List all users
- `GET /api/admin/appointments` - List all appointments
- `GET /api/admin/analytics` - Get analytics

## 🔌 Socket.io Events

### Chat Events
- `new_message` - Send new message
- `receive_message` - Receive message
- `message_read` - Mark message as read
- `typing_start` - User starts typing
- `typing_stop` - User stops typing

### Appointment Events
- `appointment_booked` - New appointment booked
- `appointment_confirmed` - Appointment confirmed
- `appointment_cancelled` - Appointment cancelled
- `appointment_reminder` - 24hr reminder

### Notification Events
- `new_notification` - New notification received
- `notification_read` - Notification marked as read

### Presence Events
- `user_online` - User comes online
- `user_offline` - User goes offline
- `get_online_users` - Request online users list

### Video Call Events (WebRTC)
- `call_initiate` - Initiate video call
- `call_offer` - Send WebRTC offer
- `call_answer` - Send WebRTC answer
- `ice_candidate` - Exchange ICE candidates
- `call_end` - End call
- `call_rejected` - Reject call

## 🔐 Security Features

- ✅ JWT-based authentication with refresh tokens
- ✅ Password hashing with bcryptjs
- ✅ Role-based access control (RBAC)
- ✅ Email verification for new accounts
- ✅ Password reset with secure tokens
- ✅ Secure file uploads with Cloudinary
- ✅ CORS protection
- ✅ Input validation with express-validator

## 📊 Database Models

### User
- Personal information
- Authentication credentials
- Role assignment
- Verification status

### DoctorProfile
- Specialization
- Consultation fee
- Available time slots
- Ratings and reviews count
- Verification status

### PatientProfile
- Medical history
- Allergies
- Current medications
- Emergency contact

### Appointment
- Doctor-Patient relationship
- Date/Time
- Status tracking
- Payment information
- Prescription reference

### Message & Conversation
- Real-time communication
- Read receipts
- File attachments

### Notification
- User-specific alerts
- Multiple notification types
- Read/Unread status

### Prescription
- Medications list
- Diagnosis
- Follow-up appointments
- PDF generation

### Review & Payment
- Doctor ratings
- Payment tracking
- Transaction history

## 🚀 Next Steps

1. **Implement Controllers** - Add full business logic to all route controllers
2. **Add Payment Integration** - Complete Stripe webhook handling
3. **Video Call Implementation** - Add WebRTC video/audio with STUN/TURN servers
4. **Admin Features** - Complete user management and analytics pages
5. **Testing** - Add unit and integration tests
6. **Deployment** - Set up Docker, CI/CD, and deploy to production

## 📝 Development Guidelines

### Code Structure
- Keep components focused and reusable
- Use custom hooks for complex logic
- Utilize Zustand for state management
- Implement React Query for server state
- Follow RESTful API conventions
- Use middleware for cross-cutting concerns

### API Response Format
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### Error Handling
- Consistent error response format
- Proper HTTP status codes
- User-friendly error messages
- Server-side input validation

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

MIT License - feel free to use this project

## 🆘 Support

For issues and questions, please open an issue in the repository.

---

**Happy coding!** 🎉
