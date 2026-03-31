import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    ClipboardList,
    Search,
    User,
    Calendar,
    Activity,
    ArrowLeft,
    Clock,
    FileText,
    Stethoscope,
    Filter
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { patientService } from '../../services/patientService';

const MedicalHistory = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');

    const { data: dashboardData, isLoading } = useQuery({
        queryKey: ['patientMedicalHistory'],
        queryFn: () => patientService.getMedicalRecords()
    });

    const medicalHistory = dashboardData?.data?.data?.medicalHistory || [];
    const bloodType = dashboardData?.data?.data?.bloodType;

    const filteredHistory = medicalHistory.filter(record =>
        record.condition?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex min-h-screen bg-gray-50/50">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="p-4 md:p-8 animate-in fade-in duration-500">
                    <div className="flex items-center gap-4 mb-8">
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 hover:bg-white rounded-xl transition text-gray-400 hover:text-primary border border-transparent hover:border-gray-100"
                        >
                            <ArrowLeft size={24} />
                        </button>
                        <div>
                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Medical History</h1>
                            <p className="text-gray-500 mt-1">Unified view of your clinical diagnoses and observations.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                        {/* Health Summary Card */}
                        <div className="xl:col-span-1 space-y-6">
                            <div className="bg-gradient-to-br from-[#0EA5E9] to-[#2563EB] rounded-[32px] p-8 text-white relative overflow-hidden shadow-2xl shadow-blue-500/20 group">
                                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-3xl group-hover:scale-125 transition duration-700"></div>
                                <h3 className="text-xl font-black mb-10 uppercase tracking-widest flex items-center gap-3">
                                    <Activity size={24} className="group-hover:animate-pulse" />
                                    Vital Stats
                                </h3>
                                <div className="space-y-8">
                                    <div>
                                        <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em] mb-2">Blood Group</p>
                                        <p className="text-4xl font-black tracking-tight drop-shadow-sm">{bloodType || 'Not Set'}</p>
                                    </div>
                                    <div className="pt-8 border-t border-white/10">
                                        <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em] mb-2">Total Records</p>
                                        <p className="text-4xl font-black tracking-tight drop-shadow-sm">{medicalHistory.length}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm relative overflow-hidden">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center">
                                        <Stethoscope size={20} className="text-primary" />
                                    </div>
                                    <h3 className="text-lg font-black text-gray-900 tracking-tight">Quick Search</h3>
                                </div>
                                <div className="relative group">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search by condition..."
                                        className="w-full pl-12 pr-4 py-4 bg-[#F9FAFB] rounded-2xl border-none focus:ring-2 focus:ring-primary/20 outline-none text-sm font-bold transition tracking-tight"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Timeline / Records List */}
                        <div className="xl:col-span-3">
                            <div className="space-y-6">
                                {isLoading ? (
                                    [1, 2, 3].map(i => (
                                        <div key={i} className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm animate-pulse h-40"></div>
                                    ))
                                ) : filteredHistory.length > 0 ? (
                                    filteredHistory.map((record, idx) => (
                                        <div key={idx} className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition duration-500 group relative overflow-hidden">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-gray-50 rounded-bl-[100px] -z-0 opacity-50 group-hover:bg-primary/5 transition"></div>

                                            <div className="relative z-10">
                                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center group-hover:scale-110 transition">
                                                            <ClipboardList size={28} />
                                                        </div>
                                                        <div>
                                                            <h3 className="text-xl font-black text-gray-900 tracking-tight">{record.condition}</h3>
                                                            <div className="flex items-center gap-4 mt-1">
                                                                <div className="flex items-center gap-1.5 text-gray-400">
                                                                    <Calendar size={14} />
                                                                    <span className="text-[10px] font-black uppercase tracking-widest">
                                                                        {new Date(record.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="px-5 py-2 bg-gray-50 rounded-full text-[10px] font-black text-gray-400 uppercase tracking-widest border border-gray-100">
                                                        Clinical Record
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                    <div className="space-y-3">
                                                        <div className="flex items-center gap-2 text-primary">
                                                            <Activity size={16} />
                                                            <span className="text-[10px] font-black uppercase tracking-widest">Diagnosis & Assessment</span>
                                                        </div>
                                                        <p className="text-gray-600 font-medium leading-relaxed bg-gray-50/50 p-4 rounded-2xl border border-gray-50">
                                                            {record.diagnosis}
                                                        </p>
                                                    </div>
                                                    <div className="space-y-3">
                                                        <div className="flex items-center gap-2 text-emerald-500">
                                                            <Clock size={16} />
                                                            <span className="text-[10px] font-black uppercase tracking-widest">Recommended Treatment</span>
                                                        </div>
                                                        <p className="text-gray-600 font-medium leading-relaxed bg-emerald-50/30 p-4 rounded-2xl border border-emerald-50">
                                                            {record.treatment || 'No specific treatment recorded.'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-32 bg-white rounded-[40px] border border-gray-100 shadow-sm flex flex-col items-center">
                                        <div className="w-32 h-32 bg-[#F8FAFC] rounded-[3rem] flex items-center justify-center mb-8 shadow-inner relative group">
                                            <div className="absolute inset-0 bg-primary/5 rounded-[3rem] scale-0 group-hover:scale-100 transition duration-500"></div>
                                            <FileText size={56} className="text-gray-200 group-hover:text-primary/20 transition relative z-10" strokeWidth={1.5} />
                                        </div>
                                        <h3 className="text-3xl font-black text-gray-900 tracking-tight mb-3">No History Found</h3>
                                        <p className="text-xs font-black text-gray-400 max-w-sm leading-relaxed uppercase tracking-[0.2em] px-8">
                                            Your clinical medical history will appear here once recorded by your doctor.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default MedicalHistory;
