# Quick Start Guide

## 📦 Installation & Running the Project

### Prerequisites
- Node.js v16+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Step 1: Backend Setup

```bash
cd server
npm install
```

Create `.env` file in `/server` with:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/healthcare-dashboard
JWT_SECRET=dev_secret_key_change_in_production
JWT_REFRESH_SECRET=dev_refresh_key_change_in_production
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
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

Start backend:
```bash
npm run dev
```

Backend runs on `http://localhost:5000`

### Step 2: Frontend Setup

```bash
cd client
npm install
```

Create `.env` file in `/client` with:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_STRIPE_PUBLIC_KEY=pk_test_your_key
```

Start frontend:
```bash
npm run dev
```

Frontend runs on `http://localhost:5173`

## 🧪 Test the Application

### Create Test Accounts

1. **Register as Patient**
   - Visit `http://localhost:5173/register`
   - Fill form with role "Patient"
   - Verify email (check console in dev mode)

2. **Register as Doctor**
   - Visit `http://localhost:5173/register`
   - Fill form with role "Doctor"
   - Verify email

3. **Login**
   - Use registered email and password
   - You'll be redirected to your role-specific dashboard

## 🗂️ Project Files Overview

### Key Backend Files
- `server.js` - Server entry point
- `config/db.js` - MongoDB connection
- `models/` - Mongoose schemas
- `routes/` - API endpoints
- `middleware/auth.js` - JWT authentication
- `socket/index.js` - Real-time events
- `utils/email.js` - Email service
- `utils/scheduler.js` - Cron jobs

### Key Frontend Files
- `App.jsx` - Main routing
- `context/SocketContext.jsx` - Socket.io setup
- `store/` - Zustand state management
- `services/apiClient.js` - Axios instance
- `pages/` - Route components
- `components/` - Reusable components

## ⚠️ Important Notes

1. **Email Verification**: Currently logs to console. For production, configure actual email service.

2. **Payment**: Stripe integration is ready. Add your test keys from Stripe Dashboard.

3. **File Uploads**: Requires Cloudinary account. Get credentials from cloudinary.com

4. **MongoDB**: 
   - Local: Install MongoDB and run `mongod`
   - Cloud: Use MongoDB Atlas and update MONGO_URI

5. **Environment Variables**: Never commit `.env` files to git!

## 📚 What's Ready to Use

✅ Backend Server with Express  
✅ MongoDB Models  
✅ Authentication (JWT + Password Reset)  
✅ Socket.io Setup  
✅ API Routes (skeleton)  
✅ React Frontend with Routing  
✅ Tailwind CSS Styling  
✅ Zustand Stores  
✅ Axios API Client  
✅ Reusable Components  
✅ Page Structures  

## 🔨 What Needs Implementation

- Controllers with business logic
- Detailed page components
- Form validations
- Error handling improvements
- Payment webhook handling
- Video call implementation
- Database queries optimization
- Tests

## 🚀 Next Commands

**To implement features, start with:**

1. Complete auth controller with password hashing
2. Build doctor/patient profile controllers
3. Create appointment booking logic
4. Implement messaging system
5. Add payment processing
6. Build dashboard pages

## 📞 Common Issues

### "Cannot connect to MongoDB"
- Make sure MongoDB is running: `mongod`
- Check MONGO_URI in .env

### "Socket not connecting"
- Ensure backend is running on 5000
- Check VITE_SOCKET_URL in frontend .env

### "CORS errors"
- Backend CORS is configured for localhost:5173
- For different origin, update server.js

### "API calls failing"
- Check if backend is running
- Verify API_URL matches backend port
- Check authentication token in LocalStorage

## 📖 Learn More

- [Express.js Docs](https://expressjs.com/)
- [React Docs](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Socket.io](https://socket.io/)
- [Mongoose](https://mongoosejs.com/)
- [Zustand](https://github.com/pmndrs/zustand)
