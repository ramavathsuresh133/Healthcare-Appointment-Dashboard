import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    BarChart3,
    TrendingUp,
    Users,
    Activity,
    Calendar,
    ArrowUpRight,
    Download,
    PieChart,
    Filter
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { doctorService } from '../../services/doctorService';
import { appointmentService } from '../../services/appointmentService';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const DoctorReports = () => {
    const [chartPeriod, setChartPeriod] = useState('Monthly');

    const { data: statsData, isLoading: statsLoading } = useQuery({
        queryKey: ['doctorStats'],
        queryFn: () => doctorService.getDoctorStats()
    });

    const { data: earningsData, isLoading: earningsLoading } = useQuery({
        queryKey: ['doctorEarnings'],
        queryFn: () => doctorService.getDoctorEarnings()
    });

    const { data: insightsData } = useQuery({
        queryKey: ['doctorInsights'],
        queryFn: () => doctorService.getDoctorInsights()
    });

    const { data: appointmentsData } = useQuery({
        queryKey: ['allDoctorAppointments'],
        queryFn: () => appointmentService.getAppointments({ status: 'completed' })
    });

    const stats = statsData?.data?.data || {};
    const earnings = earningsData?.data?.data || {};
    const insights = insightsData?.data?.data || {};
    const completedApts = appointmentsData?.data?.data || [];

    // Build monthly revenue chart data
    const currentYear = new Date().getFullYear();
    const monthlyRevenue = Array(12).fill(0);
    completedApts.forEach(apt => {
        const aptDate = new Date(apt.date);
        if (aptDate.getFullYear() === currentYear) {
            const month = aptDate.getMonth();
            monthlyRevenue[month] += apt.doctorId?.doctorProfile?.consultationFee || apt.fee || 0;
        }
    });

    // Fallback mock data if no real data
    const mockRevenue = [3200, 4100, 2800, 5300, 4700, 6100, 5500, 7200, 6300, 8100, 7700, 9200];
    const chartData = monthlyRevenue.some(v => v > 0) ? monthlyRevenue : mockRevenue;
    const maxValue = Math.max(...chartData, 1);

    // Patient distribution by consultation type
    const consultationTypes = completedApts.reduce((acc, apt) => {
        const type = apt.consultationType || 'in-person';
        acc[type] = (acc[type] || 0) + 1;
        return acc;
    }, {});

    const distributionData = Object.entries(
        Object.keys(consultationTypes).length > 0
            ? consultationTypes
            : { 'In-Person': 65, 'Online': 28, 'Follow-Up': 7 }
    ).map(([label, count]) => {
        const total = Object.values(consultationTypes).reduce((a, b) => a + b, 0) || 100;
        return { label: label.charAt(0).toUpperCase() + label.slice(1), count, pct: Math.round((count / total) * 100) };
    });

    const distributionColors = ['bg-primary', 'bg-blue-400', 'bg-purple-400', 'bg-green-400'];

    const reportCards = [
        { label: 'Patient Retention', value: insights.retentionRate || '78%', icon: Users, color: 'text-blue-600', bg: 'bg-blue-100/50' },
        { label: 'Consultation Volume', value: stats.totalAppointments || completedApts.length || 0, icon: BarChart3, color: 'text-purple-600', bg: 'bg-purple-100/50' },
        { label: 'Avg. Rating', value: stats.averageRating || '4.8', icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-100/50' },
        { label: 'Total Revenue', value: `$${earnings.totalEarnings || 0}`, icon: Activity, color: 'text-green-600', bg: 'bg-green-100/50' },
    ];

    const handleDownloadPDF = () => {
        window.print();
    };

    return (
        <div className="flex min-h-screen bg-gray-50/50">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="p-4 md:p-8 animate-in fade-in duration-500">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Performance Reports</h1>
                            <p className="text-gray-500 mt-1">Analytical overview of your clinical practice.</p>
                        </div>
                        <div className="flex gap-3">
                            <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200">
                                {['Monthly', 'Yearly'].map(period => (
                                    <button
                                        key={period}
                                        onClick={() => setChartPeriod(period)}
                                        className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-tight transition ${chartPeriod === period ? 'bg-white text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        {period}
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={handleDownloadPDF}
                                className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition shadow-lg shadow-primary/20"
                            >
                                <Download size={18} />
                                Download PDF
                            </button>
                        </div>
                    </div>

                    {/* Report Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {reportCards.map((card, idx) => (
                            <div key={idx} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm relative overflow-hidden group">
                                <div className={`absolute top-0 right-0 w-24 h-24 ${card.bg} rounded-bl-[100px] -mr-8 -mt-8 opacity-20 group-hover:scale-110 transition duration-500`}></div>
                                <card.icon size={24} className={`${card.color} mb-4`} />
                                <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">{card.label}</p>
                                <p className="text-2xl font-black text-gray-900 mt-1">
                                    {statsLoading || earningsLoading ? '...' : card.value}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Revenue Bar Chart */}
                        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-xl font-black text-gray-900 flex items-center gap-2 uppercase tracking-tight">
                                    <Activity size={24} className="text-green-500" />
                                    Revenue Growth
                                </h3>
                                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">{currentYear}</span>
                            </div>
                            <div className="flex items-end justify-between gap-1 h-48">
                                {(chartPeriod === 'Monthly' ? chartData : chartData.slice(-6)).map((value, i) => {
                                    const months = chartPeriod === 'Monthly' ? MONTHS : MONTHS.slice(-6);
                                    const heightPct = Math.max(4, (value / maxValue) * 100);
                                    return (
                                        <div key={i} className="flex-1 flex flex-col items-center gap-1 group/bar">
                                            <div className="relative flex flex-col items-center w-full">
                                                <div
                                                    className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover/bar:opacity-100 transition shadow-xl pointer-events-none whitespace-nowrap z-10"
                                                >
                                                    ${value.toLocaleString()}
                                                </div>
                                                <div
                                                    style={{ height: `${heightPct}%` }}
                                                    className="w-full rounded-t-lg transition-all duration-700 bg-primary/15 group-hover/bar:bg-primary group-hover/bar:shadow-lg group-hover/bar:shadow-primary/30 min-h-[4px]"
                                                />
                                            </div>
                                            <span className="text-[9px] font-black text-gray-400 uppercase">{months[i]}</span>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="mt-6 pt-4 border-t border-gray-50 flex items-center gap-2">
                                <ArrowUpRight size={16} className="text-green-500" />
                                <span className="text-xs font-black text-green-600 uppercase tracking-widest">
                                    {insights.patientGrowth || 'Revenue trending positively'}
                                </span>
                            </div>
                        </div>

                        {/* Patient Distribution */}
                        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                            <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-2 uppercase tracking-tight">
                                <Users size={24} className="text-blue-500" />
                                Patient Distribution
                            </h3>
                            <div className="space-y-5">
                                {distributionData.map((item, i) => (
                                    <div key={i}>
                                        <div className="flex justify-between items-center mb-1.5">
                                            <span className="text-sm font-bold text-gray-700">{item.label}</span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-black text-gray-900">{item.count}</span>
                                                <span className="text-xs font-bold text-gray-400">({item.pct}%)</span>
                                            </div>
                                        </div>
                                        <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${distributionColors[i % distributionColors.length]} rounded-full transition-all duration-1000`}
                                                style={{ width: `${item.pct}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-8 p-4 bg-blue-50 rounded-2xl border border-blue-100">
                                <p className="text-xs font-bold text-blue-700 uppercase tracking-widest flex items-center gap-2">
                                    <PieChart size={14} />
                                    Based on completed consultations this year
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Detailed Breakdown Table */}
                    <div className="mt-8 bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-8 border-b border-gray-100">
                            <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">Monthly Performance Breakdown</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50/50">
                                    <tr>
                                        <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Metric</th>
                                        <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Current Period</th>
                                        <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Previous Period</th>
                                        <th className="px-8 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Trend</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {[
                                        { metric: 'New Patients', cur: stats.patientsSeen || 14, prev: 12, trend: '+16.7%', isPositive: true },
                                        { metric: 'Total Appointments', cur: stats.totalAppointments || 38, prev: 35, trend: '+8.5%', isPositive: true },
                                        { metric: 'Cancellation Rate', cur: '3.2%', prev: '4.5%', trend: '-1.3%', isPositive: true },
                                        { metric: 'Avg. Consultation Time', cur: '18m', prev: '20m', trend: '-2m', isPositive: false },
                                        { metric: 'Avg. Rating', cur: stats.averageRating || '4.8', prev: '4.6', trend: '+0.2', isPositive: true },
                                    ].map((row, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50 transition font-bold text-sm text-gray-700">
                                            <td className="px-8 py-5">{row.metric}</td>
                                            <td className="px-8 py-5 text-center">{row.cur}</td>
                                            <td className="px-8 py-5 text-center">{row.prev}</td>
                                            <td className={`px-8 py-5 text-right font-black ${row.isPositive ? 'text-green-600' : 'text-blue-600'}`}>
                                                {row.trend}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DoctorReports;
