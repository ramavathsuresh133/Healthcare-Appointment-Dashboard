# Terminal Commands & Useful Scripts

## 🚀 Quick Start Commands

```bash
# Navigate to project
cd "Healthcare Appointment Dashboard"

# Backend
cd server
npm install
npm run dev              # Starts on :5000

# Frontend (in another terminal)
cd ../client
npm install
npm run dev             # Starts on :5173
```

## 📦 NPM Commands

### Backend Commands
```bash
cd server

# Install dependencies
npm install

# Development (auto-reload)
npm run dev

# Production
npm start

# Install specific package
npm install socket.io-client
npm install --save-dev nodemon

# Remove package
npm uninstall package-name
```

### Frontend Commands
```bash
cd client

# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm preview

# Install specific package
npm install recharts
npm install --save-dev tailwindcss
```

## 🗄️ MongoDB Commands

### Using MongoDB CLI
```bash
# Start MongoDB service (Windows)
mongod

# Connect to MongoDB
mongo

# In MongoDB shell
use healthcare-dashboard
show collections
db.users.find()
db.users.countDocuments()
db.appointments.find()

# Clear collection
db.users.deleteMany({})

# Create index
db.appointments.createIndex({ date: 1 })

# Exit
exit
```

### Using MongoDB Atlas
```bash
# Connection string format:
mongodb+srv://username:password@cluster.mongodb.net/healthcare-dashboard
```

## 📝 File Creation Commands

### Creating new files quickly
```bash
# Backend controller
touch server/controllers/prescriptionController.js

# Backend route
touch server/routes/prescriptions.js

# Frontend page
touch client/src/pages/patient/NewPage.jsx

# Frontend component
touch client/src/components/NewComponent.jsx

# Zustand store
touch client/src/store/newStore.js

# API service
touch client/src/services/newService.js
```

## 🧪 Testing Commands

### Testing API Endpoints
```bash
# Using curl
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "patient"
  }'

# Get with auth header
curl -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/auth/me

# Post with JSON
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "doctorId": "...",
    "date": "2024-03-15",
    "time": "14:30",
    "type": "video"
  }'
```

### Using Postman
```
1. Open Postman
2. Create new collection: Healthcare
3. Add requests with proper headers:
   - Authorization: Bearer <token>
   - Content-Type: application/json
4. Test all endpoints
```

## 🔧 Development Utilities

### Creating .env files
```bash
# Backend .env
cat > server/.env << EOF
PORT=5000
MONGO_URI=mongodb://localhost:27017/healthcare-dashboard
JWT_SECRET=dev_secret
JWT_REFRESH_SECRET=dev_refresh
CLOUDINARY_CLOUD_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
STRIPE_SECRET_KEY=sk_test_
EMAIL_USER=your_email
EMAIL_PASS=your_pass
CLIENT_URL=http://localhost:5173
EOF

# Frontend .env
cat > client/.env << EOF
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_STRIPE_PUBLIC_KEY=pk_test_
EOF
```

## 🐛 Debugging Commands

### Backend Debugging
```bash
# Run with debug output
DEBUG=* npm run dev

# Run specific file
node server.js

# Check what's using port 5000
netstat -ano | findstr :5000  # Windows
lsof -i :5000                  # Mac/Linux

# Kill process on port
taskkill /PID <pid> /F         # Windows
kill -9 <pid>                  # Mac/Linux
```

### Frontend Debugging
```bash
# Check port 5173
netstat -ano | findstr :5173   # Windows
lsof -i :5173                  # Mac/Linux

# Clear node_modules and reinstall
rm -rf client/node_modules
npm install

# Clear Vite cache
rm -rf client/.vite
```

## 📊 Git Commands

```bash
# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial project setup"

# Add remote (GitHub)
git remote add origin https://github.com/yourusername/healthcare-dashboard.git

# Push to GitHub
git branch -M main
git push -u origin main

# Create feature branch
git checkout -b feature/appointment-booking

# Merge feature
git checkout main
git merge feature/appointment-booking

# View status
git status
git log --oneline
```

## 🏗️ Project Structure Commands

### View project structure
```bash
# Windows PowerShell
tree /F

# Mac/Linux
tree -L 3

# Using npm package
npm install -g tree-cli
treee

# Generate file list
find . -type f -name "*.js" | head -20
```

### Count files
```bash
# Count all files
find . -type f | wc -l

# Count JS files only
find . -name "*.js" | wc -l

# Count lines of code
find . -name "*.js" -exec wc -l {} + | tail -1
```

## 📚 Useful VS Code Commands

```
Ctrl+Shift+P         Open command palette
Ctrl+P              Quick file search
Ctrl+F              Find in file
Ctrl+H              Find and replace
Ctrl+Shift+F        Find in all files
Alt+Up/Down         Move line up/down
Ctrl+Shift+K        Delete line
Ctrl+/              Toggle comment
Ctrl+D              Select next occurrence
Ctrl+Shift+L        Multi-cursor
Ctrl+Alt+Up/Down    Create multiple cursors
```

## 🔍 Common Development Tasks

### Add new feature endpoint

1. **Create controller**
```bash
touch server/controllers/featureController.js
```

2. **Add to route file**
```javascript
// server/routes/feature.js
import express from 'express';
import { getFeature, createFeature } from '../controllers/featureController.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();
router.get('/', auth, getFeature);
router.post('/', auth, createFeature);
export default router;
```

3. **Import in server.js**
```javascript
import featureRoutes from './routes/feature.js';
app.use('/api/feature', featureRoutes);
```

4. **Add service in frontend**
```javascript
// client/src/services/featureService.js
export const featureService = {
  getFeature: () => api.get('/feature'),
  createFeature: (data) => api.post('/feature', data),
};
```

### Test new endpoint
```bash
# In terminal
curl -H "Authorization: Bearer <token>" http://localhost:5000/api/feature
```

## 💻 System Commands

### Package Management
```bash
# Check Node version
node --version
npm --version

# Update npm
npm install -g npm@latest

# Clear npm cache
npm cache clean --force

# Update packages
npm update
npm outdated  # See what's outdated
```

### Environment
```bash
# Set environment variables (Windows PowerShell)
$env:NODE_ENV = "development"

# Set environment variables (Windows CMD)
set NODE_ENV=development

# Set environment variables (Mac/Linux)
export NODE_ENV=development
```

## 🔄 Process Management

### Using PM2 (Production)
```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start server.js --name "healthcare-api"

# Monitor
pm2 monit

# Logs
pm2 logs healthcare-api

# Stop
pm2 stop healthcare-api

# Restart
pm2 restart healthcare-api

# Delete
pm2 delete healthcare-api

# List running
pm2 list
```

## 📦 Dependency Management

### Check for vulnerabilities
```bash
# Check security
npm audit
npm audit fix

# Check outdated packages
npm outdated

# Update specific package
npm install package-name@latest
```

## 🚀 Performance Commands

### Build optimization
```bash
# Frontend build
cd client
npm run build

# Check bundle size
npm install -g bundlesize
bundlesize

# Analyze bundle
npm install --save-dev webpack-bundle-analyzer
```

## 📝 Useful Shortcuts

### Create multiple files
```bash
# Create multiple controllers
touch server/controllers/{userController,doctorController,patientController}.js

# Create multiple pages
touch client/src/pages/patient/{Dashboard,Appointments,Profile}.jsx
```

### Directory navigation
```bash
# Create and navigate
mkdir logs && cd logs

# Go back
cd ..

# Go to project root
cd "Healthcare Appointment Dashboard"
```

## 🎯 Quick Development Setup Script

Save as `setup.sh` (Mac/Linux) or `setup.bat` (Windows):

```bash
# setup.sh
#!/bin/bash
echo "Setting up Healthcare Dashboard..."

# Backend
cd server
echo "Installing backend dependencies..."
npm install
echo "Backend setup complete!"

# Frontend
cd ../client
echo "Installing frontend dependencies..."
npm install
echo "Frontend setup complete!"

cd ..
echo "✅ Project setup complete! Run 'npm run dev' in both server and client directories"
```

## ⚠️ Troubleshooting Commands

```bash
# If npm install fails
rm -rf node_modules package-lock.json
npm install

# Clear cache
npm cache clean --force

# Check for port conflicts
netstat -ano | findstr :5000
netstat -ano | findstr :5173

# Check Node/npm versions
node --version
npm --version
```

---

**Pro Tip**: Bookmark this file or save it as a snippet for quick reference during development!
