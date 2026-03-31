import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  Clock,
  User,
  MoreVertical,
  XCircle,
  CheckCircle,
  AlertCircle,
  Search,
  Filter,
  Plus,
  Activity,
  MessageSquare
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { appointmentService } from '../../services/appointmentService';
import { messageService } from '../../services/messageService';

const PatientAppointments = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [searchTerm, setSearchTerm] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['patientAppointments', activeTab],
    queryFn: () => {
      if (activeTab === 'upcoming') {
        return appointmentService.getAppointments({ upcoming: true });
      } else if (activeTab === 'completed') {
        return appointmentService.getAppointments({ completed: true });
      } else {
        return appointmentService.getAppointments({ status: activeTab });
      }
    }
  });

  const cancelMutation = useMutation({
    mutationFn: (id) => appointmentService.cancelAppointment(id, 'Cancelled by patient'),
    onSuccess: () => {
      queryClient.invalidateQueries(['patientAppointments']);
      toast.success('Appointment cancelled successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to cancel appointment');
    }
  });

  const appointments = data?.data?.data || [];

  const filteredAppointments = appointments.filter(apt =>
    apt.doctorId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    apt.doctorId?.doctorProfile?.specialization?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase flex items-center gap-1 w-fit"><CheckCircle size={12} /> Confirmed</span>;
      case 'pending':
        return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold uppercase flex items-center gap-1 w-fit"><Clock size={12} /> Pending</span>;
      case 'cancelled':
        return <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold uppercase flex items-center gap-1 w-fit"><XCircle size={12} /> Cancelled</span>;
      case 'completed':
        return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold uppercase flex items-center gap-1 w-fit"><CheckCircle size={12} /> Completed</span>;
      default:
        return <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold uppercase w-fit">{status}</span>;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-4 md:p-8 animate-in fade-in duration-500">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Appointments</h1>
              <p className="text-gray-500 mt-1">Manage and track your medical consultations</p>
            </div>
            <Link
              to="/patient/doctors"
              className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-primary/90 transition shadow-lg shadow-primary/20 hover:-translate-y-0.5"
            >
              <Plus size={20} />
              Book New Appointment
            </Link>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
            <div className="flex flex-col sm:flex-row items-center border-b border-gray-100">
              {['upcoming', 'completed', 'cancelled', 'pending'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-8 py-4 text-sm font-bold capitalize transition border-b-2 ${activeTab === tab
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="p-6 bg-gray-50/30 flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search by doctor or specialty..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary transition outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition">
                <Filter size={18} />
                Filter
              </button>
            </div>

            <div className="p-6">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                  <p className="text-gray-500 font-medium">Loading your appointments...</p>
                </div>
              ) : filteredAppointments.length > 0 ? (
                <div className="space-y-4">
                  {filteredAppointments.map((apt) => (
                    <div
                      key={apt._id}
                      className="group flex flex-col md:flex-row items-center justify-between p-5 rounded-2xl border border-gray-100 hover:border-primary/20 hover:bg-primary/5 transition duration-300"
                    >
                      <div className="flex items-center gap-5 w-full md:w-auto mb-4 md:mb-0">
                        <div className="relative">
                          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-gray-50">
                            {apt.doctorId?.avatar ? (
                              <img src={apt.doctorId.avatar} alt={apt.doctorId.name} className="w-full h-full object-cover" />
                            ) : (
                              <User size={30} className="text-gray-400" />
                            )}
                          </div>
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-lg flex items-center justify-center shadow-sm">
                            <Activity size={12} className="text-primary" />
                          </div>
                        </div>
                        <div>
                          <p className="font-extrabold text-gray-900 text-lg group-hover:text-primary transition">Dr. {apt.doctorId?.name}</p>
                          <p className="text-sm text-gray-500 font-medium">{apt.doctorId?.doctorProfile?.specialization}</p>
                          <div className="mt-2">
                            {getStatusBadge(apt.status)}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center gap-8 w-full md:w-auto justify-between md:justify-end">
                        <div className="flex items-center gap-4 text-center sm:text-left">
                          <div className="p-3 bg-white rounded-xl shadow-sm border border-gray-50">
                            <Calendar size={18} className="text-primary mb-0.5" />
                            <p className="text-xs font-bold text-gray-400 uppercase">Date</p>
                            <p className="font-bold text-gray-900">{new Date(apt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                          </div>
                          <div className="p-3 bg-white rounded-xl shadow-sm border border-gray-100">
                            <Clock size={18} className="text-primary mb-0.5" />
                            <p className="text-xs font-bold text-gray-400 uppercase">Time</p>
                            <p className="font-bold text-gray-900">{apt.timeSlot || apt.time}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {apt.status === 'confirmed' || apt.status === 'upcoming' ? (
                            <>
                              <button
                                onClick={async () => {
                                  try {
                                    const res = await messageService.getOrCreateConversation(apt.doctorId._id);
                                    queryClient.invalidateQueries(['conversations']);
                                    navigate('/patient/chat', { state: { conversationId: res.data.data._id } });
                                  } catch (error) {
                                    toast.error('Failed to start chat');
                                  }
                                }}
                                className="px-4 py-2 text-sm font-bold text-primary hover:bg-primary/5 rounded-xl transition flex items-center gap-2"
                              >
                                <MessageSquare size={16} />
                                Chat
                              </button>
                              <button
                                onClick={() => {
                                  navigate(`/patient/video-call/${apt._id}`, {
                                    state: {
                                      targetId: apt.doctorId._id,
                                      targetName: `Dr. ${apt.doctorId.name}`,
                                    }
                                  });
                                }}
                                className="px-4 py-2 text-sm font-bold text-green-600 hover:bg-green-50 rounded-xl transition flex items-center gap-2"
                              >
                                <Activity size={16} />
                                Call
                              </button>
                            </>
                          ) : null}
                          {apt.status === 'confirmed' || apt.status === 'pending' ? (
                            <button
                              onClick={() => {
                                if (window.confirm('Are you sure you want to cancel this appointment?')) {
                                  cancelMutation.mutate(apt._id);
                                }
                              }}
                              className="px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-xl transition"
                            >
                              Cancel
                            </button>
                          ) : null}
                          <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition">
                            <MoreVertical size={20} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-24 bg-gray-50/50 rounded-3xl border-2 border-dashed border-gray-200">
                  <div className="bg-white w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm border border-gray-100">
                    <Calendar size={40} className="text-gray-300" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">No {activeTab} appointments</h3>
                  <p className="text-gray-500 mt-2 max-w-sm mx-auto">
                    When you book an appointment, it will appear here for you to manage.
                  </p>
                  <Link
                    to="/patient/doctors"
                    className="mt-8 inline-block bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-primary/90 transition shadow-lg shadow-primary/20"
                  >
                    Find a Doctor
                  </Link>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default PatientAppointments;
