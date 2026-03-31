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
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { doctorService } from '../../services/doctorService';

const DoctorPatientHistory = () => {
    const navigate = useNavigate();
    const { patientId } = useParams();
    const [searchTerm, setSearchTerm] = useState('');

    const { data: historyData, isLoading } = useQuery({
        queryKey: ['doctorPatientHistory', patientId],
        queryFn: () => doctorService.getPatientHistory(patientId)
    });

    const patientProfile = historyData?.data?.data || {};
    const medicalHistory = patientProfile.medicalHistory || [];
    const patientUser = patientProfile.userId || {};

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
                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Clinical History</h1>
                            <p className="text-gray-500 mt-1 uppercase text-[10px] font-black tracking-widest">Viewing records for <span className="text-primary">{patientUser.name || 'Patient'}</span></p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                        {/* Patient Summary Card */}
                        <div className="xl:col-span-1 space-y-6">
                            <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm relative overflow-hidden">
                                <div className="flex flex-col items-center">
                                    <div className="w-24 h-24 rounded-3xl bg-gray-50 border-4 border-white shadow-lg overflow-hidden mb-4 flex items-center justify-center">
                                        {patientUser.avatar ? (
                                            <img src={patientUser.avatar} alt={patientUser.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <User size={40} className="text-gray-300" />
                                        )}
                                    </div>
                                    <h3 className="text-xl font-black text-gray-900 text-center">{patientUser.name}</h3>
                                    <p className="text-xs font-bold text-gray-400 text-center mt-1">{patientUser.email}</p>

                                    <div className="grid grid-cols-2 gap-4 w-full mt-8 pt-8 border-t border-gray-50">
                                        <div className="text-center">
                                            <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">Blood</p>
                                            <p className="text-lg font-black text-gray-900">{patientProfile.bloodType || 'N/A'}</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">Age</p>
                                            <p className="text-lg font-black text-gray-900">28</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm">
                                <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2">
                                    <Search size={20} className="text-primary" />
                                    Filter History
                                </h3>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="text"
                                        placeholder="Search by condition..."
                                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-primary/20 outline-none text-sm font-bold transition"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Records List */}
                        <div className="xl:col-span-3">
                            <div className="space-y-6">
                                {isLoading ? (
                                    [1, 2, 3].map(i => (
                                        <div key={i} className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm animate-pulse h-40"></div>
                                    ))
                                ) : filteredHistory.length > 0 ? (
                                    filteredHistory.map((record, idx) => (
                                        <div key={idx} className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition duration-500 group relative">
                                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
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
                                                    Clinical Entry
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div className="space-y-3">
                                                    <div className="flex items-center gap-2 text-primary">
                                                        <Activity size={16} />
                                                        <span className="text-[10px] font-black uppercase tracking-widest">Diagnosis</span>
                                                    </div>
                                                    <p className="text-gray-600 font-medium leading-relaxed bg-gray-50/50 p-4 rounded-2xl border border-gray-50">
                                                        {record.diagnosis}
                                                    </p>
                                                </div>
                                                <div className="space-y-3">
                                                    <div className="flex items-center gap-2 text-emerald-500">
                                                        <Clock size={16} />
                                                        <span className="text-[10px] font-black uppercase tracking-widest">Treatment Plan</span>
                                                    </div>
                                                    <p className="text-gray-600 font-medium leading-relaxed bg-emerald-50/30 p-4 rounded-2xl border border-emerald-50">
                                                        {record.treatment || 'No specific treatment recorded.'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-24 bg-white rounded-[40px] border border-dashed border-gray-200">
                                        <div className="w-24 h-24 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                            <FileText size={48} className="text-gray-200" />
                                        </div>
                                        <h3 className="text-2xl font-black text-gray-900 tracking-tight">No Records Found</h3>
                                        <p className="text-sm font-bold text-gray-400 mt-2 max-w-xs mx-auto uppercase tracking-widest">
                                            No clinical records have been found for this patient.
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

export default DoctorPatientHistory;
