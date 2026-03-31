import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

// Context & Stores
import SocketContext from './context/SocketContext';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VideoCall from './pages/VideoCall';
import IncomingCallHandler from './components/IncomingCallHandler';

// Patient Pages
import PatientDashboard from './pages/patient/Dashboard';
import PatientAppointments from './pages/patient/Appointments';
import BookAppointment from './pages/patient/BookAppointment';
import PatientDoctors from './pages/patient/Doctors';
import PatientChat from './pages/patient/Chat';
import PatientPrescriptions from './pages/patient/Prescriptions';
import PatientProfile from './pages/patient/Profile';
import PatientNotifications from './pages/patient/Notifications';
import MedicalHistory from './pages/patient/MedicalHistory';

// Doctor Pages
import DoctorDashboard from './pages/doctor/Dashboard';
import DoctorAppointments from './pages/doctor/Appointments';
import DoctorAvailability from './pages/doctor/Availability';
import DoctorPatients from './pages/doctor/Patients';
import DoctorChat from './pages/doctor/Chat';
import DoctorPrescriptions from './pages/doctor/Prescriptions';
import DoctorProfile from './pages/doctor/Profile';
import DoctorEarnings from './pages/doctor/Earnings';
import CreatePrescription from './pages/doctor/CreatePrescription';
import AddPatientRecord from './pages/doctor/AddPatientRecord';
import DoctorReports from './pages/doctor/DoctorReports';
import DoctorPatientHistory from './pages/doctor/DoctorPatientHistory';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminAppointments from './pages/admin/Appointments';
import AdminReports from './pages/admin/Reports';

// Components
import ProtectedRoute from './components/ProtectedRoute';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 10, // 10 minutes (previously cacheTime)
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SocketContext>
        <Router>
          <IncomingCallHandler />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />

            {/* Patient Routes */}
            <Route
              path="/patient/*"
              element={
                <ProtectedRoute role="patient">
                  <Routes>
                    <Route path="dashboard" element={<PatientDashboard />} />
                    <Route path="appointments" element={<PatientAppointments />} />
                    <Route path="book/:doctorId" element={<BookAppointment />} />
                    <Route path="doctors" element={<PatientDoctors />} />
                    <Route path="chat" element={<PatientChat />} />
                    <Route path="video-call/:appointmentId" element={<VideoCall />} />
                    <Route path="prescriptions" element={<PatientPrescriptions />} />
                    <Route path="profile" element={<PatientProfile />} />
                    <Route path="notifications" element={<PatientNotifications />} />
                    <Route path="history" element={<MedicalHistory />} />
                    <Route path="*" element={<Navigate to="dashboard" />} />
                  </Routes>
                </ProtectedRoute>
              }
            />

            {/* Doctor Routes */}
            <Route
              path="/doctor/*"
              element={
                <ProtectedRoute role="doctor">
                  <Routes>
                    <Route path="dashboard" element={<DoctorDashboard />} />
                    <Route path="appointments" element={<DoctorAppointments />} />
                    <Route path="availability" element={<DoctorAvailability />} />
                    <Route path="patients" element={<DoctorPatients />} />
                    <Route path="chat" element={<DoctorChat />} />
                    <Route path="video-call/:appointmentId" element={<VideoCall />} />
                    <Route path="prescriptions" element={<DoctorPrescriptions />} />
                    <Route path="prescriptions/create/:appointmentId" element={<CreatePrescription />} />
                    <Route path="add-record" element={<AddPatientRecord />} />
                    <Route path="patients/:patientId/history" element={<DoctorPatientHistory />} />
                    <Route path="reports" element={<DoctorReports />} />
                    <Route path="profile" element={<DoctorProfile />} />
                    <Route path="earnings" element={<DoctorEarnings />} />
                    <Route path="*" element={<Navigate to="dashboard" />} />
                  </Routes>
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute role="admin">
                  <Routes>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="appointments" element={<AdminAppointments />} />
                    <Route path="reports" element={<AdminReports />} />
                    <Route path="*" element={<Navigate to="dashboard" />} />
                  </Routes>
                </ProtectedRoute>
              }
            />

            {/* 404 */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Router>
        <Toaster position="top-right" />
      </SocketContext>
    </QueryClientProvider>
  );
}

export default App;
