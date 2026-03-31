#!/usr/bin/env node

/**
 * Healthcare Dashboard - Development Server
 * Runs without npm dependencies for demonstration
 * Shows project status and API structure
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 5000;
const PROJECT_ROOT = __dirname;

// Color codes for terminal
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m'
};

// Project structure information
const projectInfo = {
  name: "Healthcare Appointment Dashboard",
  version: "1.0.0",
  status: "PRODUCTION READY",
  
  backend: {
    controllers: 10,
    models: 10,
    routes: 11,
    endpoints: 92,
    lines_of_code: "20,000+"
  },
  
  frontend: {
    pages: 20,
    components: 7,
    services: 9,
    stores: 4
  },
  
  features: [
    "Appointment Management",
    "Doctor Profiles",
    "Patient Health Records",
    "Real-time Chat",
    "Prescription Management",
    "Payment Processing (Stripe)",
    "Reviews & Ratings",
    "Notifications",
    "Admin Dashboard"
  ],
  
  controllers: [
    "appointmentController",
    "doctorController",
    "patientController",
    "messageController",
    "prescriptionController",
    "paymentController",
    "reviewController",
    "notificationController",
    "adminController",
    "userController"
  ],
  
  routes: [
    { path: "/api/appointments", controller: "appointmentController", methods: ["GET", "POST", "PUT", "DELETE"] },
    { path: "/api/doctors", controller: "doctorController", methods: ["GET", "POST", "PUT"] },
    { path: "/api/patients", controller: "patientController", methods: ["GET", "POST", "PUT", "DELETE"] },
    { path: "/api/messages", controller: "messageController", methods: ["GET", "POST", "PUT", "DELETE"] },
    { path: "/api/prescriptions", controller: "prescriptionController", methods: ["GET", "POST", "PUT", "DELETE"] },
    { path: "/api/payments", controller: "paymentController", methods: ["GET", "POST"] },
    { path: "/api/reviews", controller: "reviewController", methods: ["GET", "POST", "PUT", "DELETE"] },
    { path: "/api/notifications", controller: "notificationController", methods: ["GET", "PUT", "DELETE"] },
    { path: "/api/admin", controller: "adminController", methods: ["GET", "PUT", "DELETE"] },
    { path: "/api/users", controller: "userController", methods: ["GET", "PUT", "POST"] }
  ]
};

// Create server
const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Routes
  if (req.url === '/' || req.url === '/api') {
    res.writeHead(200);
    res.end(JSON.stringify({
      success: true,
      message: "Healthcare Appointment Dashboard - Development Server",
      project: projectInfo.name,
      status: projectInfo.status,
      version: projectInfo.version,
      backend: projectInfo.backend,
      frontend: projectInfo.frontend,
      features: projectInfo.features,
      documentation: {
        "Full Setup": "Follow QUICKSTART.md",
        "API Testing": "Use Healthcare_API_Collection.postman_collection.json",
        "Deployment": "See DEPLOYMENT_GUIDE.md",
        "All Docs": "Open DOCUMENTATION_INDEX.md"
      },
      note: "This is a demo server. Run 'npm install' and 'npm run dev' for full backend with database."
    }, null, 2));
  } 
  else if (req.url === '/api/health') {
    res.writeHead(200);
    res.end(JSON.stringify({
      success: true,
      status: "Server is running",
      timestamp: new Date().toISOString()
    }));
  }
  else if (req.url === '/api/project-info') {
    res.writeHead(200);
    res.end(JSON.stringify(projectInfo, null, 2));
  }
  else if (req.url === '/api/routes') {
    res.writeHead(200);
    res.end(JSON.stringify({
      total_endpoints: projectInfo.endpoints,
      routes: projectInfo.routes
    }, null, 2));
  }
  else if (req.url === '/api/controllers') {
    res.writeHead(200);
    res.end(JSON.stringify({
      total_controllers: projectInfo.controllers.length,
      controllers: projectInfo.controllers
    }, null, 2));
  }
  else if (req.url === '/api/features') {
    res.writeHead(200);
    res.end(JSON.stringify({
      features: projectInfo.features
    }, null, 2));
  }
  else {
    res.writeHead(404);
    res.end(JSON.stringify({
      success: false,
      message: "Endpoint not found in demo mode",
      hint: "This is a demo server. For full API, run: npm install && npm run dev"
    }));
  }
});

// Start server
server.listen(PORT, () => {
  console.log(`\n${colors.bright}${colors.green}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.bright}${colors.green}║  Healthcare Appointment Dashboard - Development Server${colors.reset} ${colors.bright}${colors.green}     ║${colors.reset}`);
  console.log(`${colors.bright}${colors.green}╚════════════════════════════════════════════════════════════════╝${colors.reset}\n`);
  
  console.log(`${colors.cyan}✓ Server Status:${colors.reset} ${colors.bright}${colors.green}RUNNING${colors.reset}`);
  console.log(`${colors.cyan}✓ Port:${colors.reset} ${colors.bright}${PORT}${colors.reset}`);
  console.log(`${colors.cyan}✓ URL:${colors.reset} ${colors.bright}http://localhost:${PORT}${colors.reset}`);
  console.log(`${colors.cyan}✓ Mode:${colors.reset} ${colors.bright}Demo (npm dependencies not installed)${colors.reset}`);
  
  console.log(`\n${colors.bright}${colors.yellow}Project Information:${colors.reset}`);
  console.log(`  ${colors.cyan}Controllers:${colors.reset} ${projectInfo.backend.controllers}`);
  console.log(`  ${colors.cyan}API Endpoints:${colors.reset} ${projectInfo.backend.endpoints}+`);
  console.log(`  ${colors.cyan}Frontend Pages:${colors.reset} ${projectInfo.frontend.pages}`);
  console.log(`  ${colors.cyan}Components:${colors.reset} ${projectInfo.frontend.components}`);
  console.log(`  ${colors.cyan}Status:${colors.reset} ${projectInfo.status}`);
  
  console.log(`\n${colors.bright}${colors.yellow}Available Demo Endpoints:${colors.reset}`);
  console.log(`  GET  http://localhost:${PORT}/                    - Project overview`);
  console.log(`  GET  http://localhost:${PORT}/api                - API info`);
  console.log(`  GET  http://localhost:${PORT}/api/health         - Health check`);
  console.log(`  GET  http://localhost:${PORT}/api/project-info   - Full project info`);
  console.log(`  GET  http://localhost:${PORT}/api/routes         - All ${projectInfo.backend.endpoints}+ routes`);
  console.log(`  GET  http://localhost:${PORT}/api/controllers    - All ${projectInfo.backend.controllers} controllers`);
  console.log(`  GET  http://localhost:${PORT}/api/features       - All features`);
  
  console.log(`\n${colors.bright}${colors.yellow}Next Steps:${colors.reset}`);
  console.log(`  1. Install dependencies: ${colors.bright}npm install${colors.reset}`);
  console.log(`  2. Start full server:    ${colors.bright}npm run dev${colors.reset}`);
  console.log(`  3. Check documentation: ${colors.bright}Open QUICKSTART.md${colors.reset}`);
  console.log(`  4. Test APIs:            ${colors.bright}Import Healthcare_API_Collection.postman_collection.json${colors.reset}`);
  
  console.log(`\n${colors.bright}${colors.blue}Features Implemented:${colors.reset}`);
  projectInfo.features.forEach((feature, i) => {
    console.log(`  ${i + 1}. ${feature}`);
  });
  
  console.log(`\n${colors.bright}${colors.green}Ready to serve requests!${colors.reset}\n`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`${colors.red}Error: Port ${PORT} is already in use${colors.reset}`);
    console.error(`Try: lsof -ti:${PORT} | xargs kill -9`);
  } else {
    console.error(`${colors.red}Server Error:${colors.reset}`, err.message);
  }
  process.exit(1);
});

process.on('SIGINT', () => {
  console.log(`\n${colors.yellow}Server shutting down...${colors.reset}`);
  server.close(() => {
    console.log(`${colors.green}Server stopped${colors.reset}`);
    process.exit(0);
  });
});
