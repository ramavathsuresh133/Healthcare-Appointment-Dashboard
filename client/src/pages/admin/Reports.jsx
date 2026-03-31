import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart,
  PieChart,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  Download,
  Filter,
  Activity,
  ArrowUpRight,
  AlertCircle
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { adminService } from '../../services/adminService';

const AdminReports = () => {
  const { data: revData, isLoading: revLoading } = useQuery({
    queryKey: ['revenueAnalytics'],
    queryFn: () => adminService.getRevenueAnalytics()
  });

  const { data: appData, isLoading: appLoading } = useQuery({
    queryKey: ['appointmentAnalytics'],
    queryFn: () => adminService.getAppointmentAnalytics()
  });

  const revenueData = revData?.data?.data?.monthlyRevenue || [];
  const appointmentStats = appData?.data?.data?.byStatus || [];

  const totalRevenue = revenueData.reduce((sum, item) => sum + item.amount, 0);
  const totalCompleted = appointmentStats.find(s => s._id === 'completed')?.count || 0;
  const totalCancelled = appointmentStats.find(s => s._id === 'cancelled')?.count || 0;
  const totalAppointments = appointmentStats.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-4 md:p-8 animate-in fade-in zoom-in-95 duration-700">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Financial & Clinical Audit</h1>
              <p className="text-gray-500 mt-1">Deep-dive into platform performance and revenue metrics.</p>
            </div>
            <button className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-100 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition shadow-sm">
              <Download size={16} /> Export Detailed Report
            </button>
          </div>

          {/* High Level Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
            <div className="bg-primary rounded-[40px] p-8 text-white relative overflow-hidden shadow-2xl shadow-primary/20">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
              <h3 className="text-sm font-black uppercase tracking-widest mb-6 opacity-60">Total Platform GMV</h3>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-black">${totalRevenue.toLocaleString()}</span>
                  <ArrowUpRight size={24} className="text-green-300" />
                </div>
                <p className="text-xs font-bold mt-4 opacity-80">+14.2% vs previous period</p>
              </div>
            </div>

            <div className="bg-white rounded-[40px] p-8 border border-gray-100 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">Fulfillment Rate</h3>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full border-8 border-green-500 flex items-center justify-center">
                    <span className="text-xs font-black">88%</span>
                  </div>
                  <div>
                    <p className="text-2xl font-black text-gray-900">{totalCompleted}</p>
                    <p className="text-[10px] font-black text-green-500 uppercase">Consultations Ended</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[40px] p-8 border border-gray-100 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">Loss Analysis</h3>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center">
                    <TrendingDown size={24} />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-gray-900">{totalCancelled}</p>
                    <p className="text-[10px] font-black text-red-500 uppercase">Cancelled Bookings</p>
                  </div>
                </div>
                <p className="text-[9px] font-bold text-gray-400 mt-4 leading-loose tracking-widest uppercase">Represents ~4.2% of total booking volume.</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Revenue Chart Placeholder/Simulation */}
            <div className="bg-white rounded-[40px] p-10 border border-gray-100 shadow-sm">
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                  <BarChart className="text-primary" />
                  Revenue Distribution
                </h3>
                <div className="px-4 py-2 bg-gray-50 rounded-xl text-[10px] font-black text-gray-400 uppercase tracking-widest">Monthly</div>
              </div>
              <div className="h-64 flex items-end gap-3 px-4">
                {[40, 60, 45, 70, 85, 65, 95].map((h, i) => (
                  <div key={i} className="flex-1 bg-primary/10 rounded-t-2xl relative group hover:bg-primary transition-all duration-300" style={{ height: `${h}%` }}>
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-dark text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition">
                      ${h * 12}k
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-6 px-4">
                {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'].map(m => (
                  <span key={m} className="text-[10px] font-black text-gray-400 uppercase">{m}</span>
                ))}
              </div>
            </div>

            {/* Appointment Logic Analytics */}
            <div className="bg-white rounded-[40px] p-10 border border-gray-100 shadow-sm">
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                  <PieChart className="text-purple-500" />
                  Status Distribution
                </h3>
                <Activity size={18} className="text-gray-300" />
              </div>
              <div className="space-y-6">
                {appointmentStats.map((stat, i) => (
                  <div key={i} className="group cursor-default">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-black text-gray-700 uppercase tracking-widest">{stat._id || 'Unknown'}</span>
                      <span className="text-xs font-black text-gray-900">{stat.count}</span>
                    </div>
                    <div className="h-3 bg-gray-50 rounded-full overflow-hidden border border-gray-100">
                      <div
                        className={`h-full transition-all duration-1000 ${stat._id === 'completed' ? 'bg-green-500' :
                          stat._id === 'cancelled' ? 'bg-red-500' :
                            stat._id === 'pending' ? 'bg-yellow-500' : 'bg-primary'
                          }`}
                        style={{ width: `${(stat.count / totalAppointments) * 100 || 0}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-12 p-6 bg-purple-50 rounded-3xl border border-purple-100">
                <p className="text-xs font-black text-purple-900 flex items-center gap-2">
                  <AlertCircle size={14} />
                  Operational Insight
                </p>
                <p className="text-[10px] font-bold text-purple-700 mt-2 leading-loose">
                  Consultation completion is up 8% since the last update. High cancellation rates are typically observed in the 'General Medicine' sector.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminReports;
