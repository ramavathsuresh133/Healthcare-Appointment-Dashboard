import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Users,
  User,
  Calendar,
  DollarSign,
  TrendingUp,
  Activity,
  UserPlus,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { adminService } from '../../services/adminService';

const AdminDashboard = () => {
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['adminStats'],
    queryFn: () => adminService.getDashboardStats()
  });

  const stats = [
    { label: 'Total Patients', value: statsData?.data?.data?.totalPatients || 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', trend: '+12% Yearly' },
    { label: 'Total Doctors', value: statsData?.data?.data?.totalDoctors || 0, icon: User, color: 'text-purple-600', bg: 'bg-purple-50', trend: '+5% Monthly' },
    { label: 'Appointments', value: statsData?.data?.data?.totalAppointments || 0, icon: Calendar, color: 'text-orange-600', bg: 'bg-orange-50', trend: '+18% Weekly' },
    { label: 'Platform Revenue', value: `$${statsData?.data?.data?.totalRevenue || 0}`, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50', trend: '+22% Growth' },
  ];

  const recentUsers = statsData?.data?.data?.recentUsers || [];

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-4 md:p-8 animate-in fade-in zoom-in-95 duration-500">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Platform Command Center</h1>
              <p className="text-gray-500 mt-1">Real-time oversight of the Healthcare Ecosystem.</p>
            </div>
            <div className="flex gap-3">
              <span className="px-4 py-2 bg-green-50 text-green-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-100 flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div> System Online
              </span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {stats.map((stat, idx) => (
              <div key={idx} className="bg-white p-8 rounded-[36px] shadow-sm border border-gray-100 hover:shadow-xl hover:shadow-primary/5 transition duration-500 group">
                <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-6 border-2 border-white shadow-sm group-hover:scale-110 transition`}>
                  <stat.icon size={24} />
                </div>
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{stat.label}</h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-gray-900 tracking-tight">{stat.value}</span>
                  <span className="text-[10px] font-bold text-green-500">{stat.trend}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Recent Registrations */}
            <div className="xl:col-span-2 bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-8 border-b border-gray-50 flex justify-between items-center">
                <h2 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                  <UserPlus className="text-primary" size={24} />
                  Newest Platform Members
                </h2>
                <button className="text-xs font-black text-primary uppercase tracking-widest hover:underline">View Directory</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50/50">
                      <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Member</th>
                      <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Role</th>
                      <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                      <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {statsLoading ? (
                      [1, 2, 3].map(i => <tr key={i} className="animate-pulse"><td colSpan="4" className="px-8 py-6 h-12 bg-gray-50/30"></td></tr>)
                    ) : recentUsers.map((u) => (
                      <tr key={u._id} className="hover:bg-gray-50/80 transition group">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center font-black text-primary uppercase text-sm border border-gray-100">
                              {u.avatar ? <img src={u.avatar} className="w-full h-full object-cover rounded-xl" /> : u.name[0]}
                            </div>
                            <div>
                              <p className="font-extrabold text-gray-900 leading-none">{u.name}</p>
                              <p className="text-[10px] font-bold text-gray-400 mt-1">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${u.role === 'doctor' ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-blue-50 text-blue-600 border-blue-100'
                            }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-8 py-5">
                          <span className="flex items-center gap-1.5 text-[10px] font-black text-green-500 uppercase">
                            <ShieldCheck size={14} /> Active
                          </span>
                        </td>
                        <td className="px-8 py-5">
                          <span className="text-[10px] font-black text-gray-400 uppercase">{new Date(u.createdAt).toLocaleDateString()}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Actions/Alerts */}
            <div className="space-y-6">
              <div className="bg-dark rounded-[40px] p-8 text-white relative overflow-hidden shadow-2xl shadow-dark/20">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
                <h3 className="text-xl font-black mb-10 flex items-center gap-2 uppercase tracking-tight">
                  <Activity size={24} className="text-primary-300" />
                  System Health
                </h3>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold opacity-60 uppercase">Server Load</span>
                      <span className="text-xs font-black">28%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-primary-400 w-[28%]"></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold opacity-60 uppercase">DB Latency</span>
                      <span className="text-xs font-black">42ms</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-green-400 w-[42%]"></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-[40px] p-8 border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2 tracking-tight uppercase">Platform Alerts</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-orange-50 border border-orange-100 rounded-3xl flex items-start gap-3">
                    <AlertCircle className="text-orange-500 shrink-0" size={18} />
                    <div>
                      <p className="text-xs font-black text-orange-900 leading-snug">4 Pending Doctor Verifications</p>
                      <p className="text-[9px] font-bold text-orange-700 mt-0.5">Application queue needs review.</p>
                    </div>
                  </div>
                  <div className="p-4 bg-red-50 border border-red-100 rounded-3xl flex items-start gap-3">
                    <Activity className="text-red-500 shrink-0" size={18} />
                    <div>
                      <p className="text-xs font-black text-red-900 leading-snug">High Traffic Detected</p>
                      <p className="text-[9px] font-bold text-red-700 mt-0.5">+45% concurrent users vs yesterday.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
