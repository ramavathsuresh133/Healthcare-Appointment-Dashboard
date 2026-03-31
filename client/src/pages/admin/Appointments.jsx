import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Calendar,
  Search,
  Filter,
  Clock,
  User,
  Stethoscope,
  ChevronRight,
  Activity,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { appointmentService } from '../../services/appointmentService';

const AdminAppointments = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Using existing appointmentService, might need admin-specific endpoint if available
  // For now, using getAppointments and filtering as admin
  const { data, isLoading } = useQuery({
    queryKey: ['adminAllAppointments'],
    queryFn: () => appointmentService.getAppointments()
  });

  const appointments = data?.data?.data || [];

  const filteredAppointments = appointments.filter(app => {
    const matchesSearch = app.patientId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.doctorId?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-green-50 text-green-600 border-green-100';
      case 'pending': return 'bg-yellow-50 text-yellow-600 border-yellow-100';
      case 'cancelled': return 'bg-red-50 text-red-600 border-red-100';
      case 'completed': return 'bg-blue-50 text-blue-600 border-blue-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-4 md:p-8 animate-in fade-in slide-in-from-right-4 duration-700">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Consultation Log</h1>
              <p className="text-gray-500 mt-1">Monitor all patient-provider appointments in real-time.</p>
            </div>
            <div className="bg-white p-2 rounded-2xl border border-gray-100 flex gap-2 shadow-sm">
              <div className="px-4 py-2 bg-primary/5 rounded-xl">
                <p className="text-[10px] font-black text-primary uppercase tracking-widest leading-none mb-1">Total Logs</p>
                <p className="text-xl font-black text-gray-900">{appointments.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-4 w-full md:w-auto">
                <div className="relative flex-1 md:w-80">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Search patients or doctors..."
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-primary/20 outline-none font-bold text-sm transition"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-2xl">
                  <Filter size={16} className="text-gray-400" />
                  <select
                    className="bg-transparent border-none outline-none font-black text-[10px] uppercase tracking-widest text-gray-700 cursor-pointer"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50/50">
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Medical Case</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Doctor / Specialty</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Timeline</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                    <th className="px-8 py-5 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {isLoading ? (
                    [1, 2, 3, 4, 5].map(i => <tr key={i} className="animate-pulse"><td colSpan="5" className="px-8 py-6 h-12 bg-gray-50/30"></td></tr>)
                  ) : filteredAppointments.map((app) => (
                    <tr key={app._id} className="hover:bg-gray-50/60 transition group">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
                            <User size={18} />
                          </div>
                          <div>
                            <p className="font-extrabold text-gray-900 leading-none">{app.patientId?.name || 'Anonymous'}</p>
                            <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tighter">ID: #{app._id?.slice(-6)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <Stethoscope size={16} className="text-primary" />
                          <div>
                            <p className="font-bold text-gray-700 leading-none">Dr. {app.doctorId?.name}</p>
                            <p className="text-[10px] font-black text-gray-400 uppercase mt-0.5 tracking-tight">{app.doctorId?.specialization || 'Specialist'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex flex-col gap-1">
                          <span className="flex items-center gap-1.5 text-[10px] font-black text-gray-600 uppercase">
                            <Calendar size={12} className="text-gray-400" /> {new Date(app.date).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1.5 text-[10px] font-black text-gray-400 uppercase tracking-tighter">
                            <Clock size={12} /> {app.timeSlot}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${getStatusStyle(app.status)}`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <button className="p-2 text-gray-400 hover:text-primary transition">
                          <ChevronRight size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredAppointments.length === 0 && !isLoading && (
                    <tr>
                      <td colSpan="5" className="px-8 py-20 text-center">
                        <div className="flex flex-col items-center">
                          <Activity size={48} className="text-gray-100 mb-4" />
                          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">No matching consultations found</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminAppointments;
