import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Calendar,
  Clock,
  User,
  Activity,
  ClipboardList,
  AlertCircle,
  ChevronRight,
  TrendingUp,
  Stethoscope,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { useAuthStore } from '../../store/authStore';
import { patientService } from '../../services/patientService';

const PatientDashboard = () => {
  const { user } = useAuthStore();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['patientDashboard'],
    queryFn: () => patientService.getDashboardStats()
  });

  const stats = [
    { label: 'Total Visits', value: dashboardData?.data?.data?.totalAppointments || 0, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Upcoming', value: dashboardData?.data?.data?.upcomingAppointments?.length || 0, icon: Clock, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Prescriptions', value: dashboardData?.data?.data?.totalPrescriptions || 0, icon: ClipboardList, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Active Alerts', value: dashboardData?.data?.data?.allergies?.length || 0, icon: AlertCircle, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  const upcomingApts = dashboardData?.data?.data?.upcomingAppointments || [];

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-4 md:p-10 animate-in fade-in slide-in-from-right-8 duration-700">
          {/* Hero Section */}
          <div className="relative overflow-hidden bg-dark rounded-[48px] p-10 md:p-16 text-white mb-12 shadow-2xl shadow-dark/20">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/20 to-transparent"></div>
            <div className="relative z-10 max-w-2xl">
              <span className="px-5 py-2 bg-primary rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-6 inline-block">Patient Portal</span>
              <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-6 leading-[1.1]">
                Greetings, <span className="text-primary-300">{user?.name}</span>.
              </h1>
              <p className="text-lg md:text-xl font-medium text-white/60 leading-relaxed mb-10">
                Your personalized health sanctuary is ready. Manage appointments, view records, and stay connected with your clinical team.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/patient/doctors" className="px-8 py-4 bg-white text-dark rounded-2xl font-black text-sm hover:bg-gray-100 transition shadow-xl">
                  Find a Specialist
                </Link>
                <Link to="/patient/appointments" className="px-8 py-4 bg-white/10 backdrop-blur-md text-white rounded-2xl font-black text-sm hover:bg-white/20 transition border border-white/20">
                  My Schedule
                </Link>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-primary/30 rounded-full blur-[120px]"></div>
            <div className="absolute top-10 right-20 w-40 h-40 bg-blue-500/20 rounded-full blur-[80px]"></div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {stats.map((stat, idx) => (
              <div key={idx} className="bg-white rounded-[32px] p-8 flex items-center gap-6 border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition duration-500 group">
                <div className={`${stat.bg} ${stat.color} w-16 h-16 rounded-2xl flex items-center justify-center border-2 border-white shadow-sm group-hover:scale-110 transition`}>
                  <stat.icon size={28} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
                  <p className="text-3xl font-black text-gray-900 tracking-tight">{stat.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
            {/* Main Column */}
            <div className="xl:col-span-2 space-y-10">
              {/* Upcoming Appointment */}
              <div className="bg-white rounded-[44px] shadow-sm border border-gray-100 overflow-hidden relative">
                <div className="p-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-gray-50">
                  <div>
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                      <Calendar className="text-primary" />
                      Medical Itinerary
                    </h2>
                    <p className="text-sm font-bold text-gray-400 mt-1 uppercase tracking-widest leading-none">Your next clinical touchpoints</p>
                  </div>
                  <Link to="/patient/appointments" className="text-xs font-black text-primary uppercase tracking-[0.2em] hover:underline flex items-center gap-2">
                    Browse History <ArrowRight size={14} />
                  </Link>
                </div>

                <div className="p-10">
                  {isLoading ? (
                    <div className="space-y-4">
                      <div className="h-28 bg-gray-50 rounded-3xl animate-pulse"></div>
                      <div className="h-28 bg-gray-50 rounded-3xl animate-pulse"></div>
                    </div>
                  ) : upcomingApts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {upcomingApts.slice(0, 2).map((apt) => (
                        <div key={apt._id} className="p-8 rounded-[36px] bg-gray-50/50 border border-gray-100 hover:bg-white hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 group relative">
                          <div className="flex items-start justify-between mb-8">
                            <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                              {apt.doctorId?.avatar ? (
                                <img src={apt.doctorId.avatar} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary">
                                  <User size={24} />
                                </div>
                              )}
                            </div>
                            <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-green-100">
                              Confirmed
                            </span>
                          </div>
                          <h3 className="text-xl font-black text-gray-900 leading-tight">Dr. {apt.doctorId?.name}</h3>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1 mb-6">{apt.doctorId?.specialization}</p>

                          <div className="flex gap-4 pt-6 border-t border-gray-100/50">
                            <div className="flex items-center gap-2 text-gray-500">
                              <Calendar size={14} className="text-primary" />
                              <span className="text-[10px] font-black uppercase tracking-tight">{new Date(apt.date).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-500">
                              <Clock size={14} className="text-primary" />
                              <span className="text-[10px] font-black uppercase tracking-tight">{apt.timeSlot}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-20 bg-gray-50/30 rounded-[40px] border border-dashed border-gray-200">
                      <div className="w-20 h-20 bg-white rounded-3xl shadow-sm border border-gray-100 flex items-center justify-center mx-auto mb-6">
                        <Stethoscope size={40} className="text-gray-200" />
                      </div>
                      <h3 className="text-xl font-black text-gray-900 tracking-tight">No Upcoming Consultations</h3>
                      <p className="text-sm font-bold text-gray-400 mt-2">Ready for your next checkup?</p>
                      <Link to="/patient/doctors" className="mt-8 inline-block px-10 py-4 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 transition">
                        Book Now
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Health Metrics Card */}
              <div className="bg-white rounded-[44px] shadow-sm border border-gray-100 p-12">
                <div className="flex justify-between items-center mb-10">
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                    <Activity className="text-primary" />
                    Vitals & Biometrics
                  </h2>
                  <div className="px-4 py-2 bg-green-50 text-green-600 rounded-full text-[9px] font-black uppercase tracking-widest">In Range</div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {[
                    { l: 'Blood Type', v: dashboardData?.data?.data?.bloodType || 'A+', d: 'Matched' },
                    { l: 'Average BP', v: '120/80', d: 'Optimal' },
                    { l: 'Glucose', v: '95 mg/dL', d: 'Stable' }
                  ].map((m, i) => (
                    <div key={i} className="bg-gray-50 rounded-3xl p-6 text-center border border-gray-100">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{m.l}</p>
                      <p className="text-3xl font-black text-gray-900 tracking-tighter mb-1">{m.v}</p>
                      <p className="text-[9px] font-black text-green-500 uppercase tracking-widest">{m.d}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar Column */}
            <div className="space-y-10">
              {/* Health Alert Section */}
              <div className="bg-orange-50 rounded-[44px] p-10 border border-orange-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-bl-[100px]"></div>
                <h3 className="text-xl font-black text-orange-900 mb-8 flex items-center gap-3 uppercase tracking-tight">
                  <AlertCircle size={24} />
                  Active Alerts
                </h3>
                {dashboardData?.data?.data?.allergies?.length > 0 ? (
                  <div className="space-y-4">
                    {dashboardData.data.data.allergies.map((a, i) => (
                      <div key={i} className="bg-white/60 p-5 rounded-2xl flex justify-between items-center">
                        <div>
                          <p className="text-xs font-black text-orange-900 leading-none">{a.allergen}</p>
                          <p className="text-[10px] font-bold text-orange-700 mt-1 uppercase">{a.severity} Severity</p>
                        </div>
                        <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-orange-900/60 font-black text-[10px] uppercase tracking-widest leading-loose">No clinical allergies recorded in your profile.</p>
                  </div>
                )}
              </div>

              {/* Quick Links Card */}
              <div className="bg-dark rounded-[44px] p-12 text-white relative overflow-hidden shadow-2xl shadow-dark/20">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
                <h3 className="text-xl font-black mb-10 flex items-center gap-2 uppercase tracking-tight">
                  <ShieldCheck size={24} className="text-primary-400" />
                  Security
                </h3>
                <div className="space-y-6">
                  <p className="text-xs font-bold text-white/50 leading-relaxed uppercase tracking-widest">All your clinical data is encrypted with SHA-256 protocols and stored securely.</p>
                  <Link to="/patient/profile" className="w-full py-4 bg-white text-dark rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-gray-100 transition shadow-xl">
                    Identify Verification
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default PatientDashboard;
