import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
    ClipboardList,
    Search,
    User,
    Calendar,
    Save,
    ArrowLeft,
    Activity,
    AlertCircle,
    CheckCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { doctorService } from '../../services/doctorService';

const AddPatientRecord = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [formData, setFormData] = useState({
        condition: '',
        diagnosis: '',
        treatment: '',
        date: new Date().toISOString().split('T')[0]
    });

    const { data: patientsData, isLoading } = useQuery({
        queryKey: ['doctorPatients'],
        queryFn: () => doctorService.getDoctorPatients()
    });

    const patients = patientsData?.data?.data || [];
    const filteredPatients = patients.filter(p =>
        p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const addRecordMutation = useMutation({
        mutationFn: (data) => doctorService.addPatientRecord(data),
        onSuccess: () => {
            toast.success('Medical record added successfully!');
            navigate('/doctor/patients');
        },
        onError: (error) => {
            console.error('Save Record Error:', error);
            const message = error.response?.data?.message || 'Failed to add record';
            toast.error(message);
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        
        console.log('Form Submit Triggered', { selectedPatient, formData });

        if (!selectedPatient) {
            toast.error('Please select a patient first');
            return;
        }

        if (!formData.condition.trim()) {
            toast.error('Please enter a clinical condition or title');
            return;
        }

        if (!formData.diagnosis.trim()) {
            toast.error('Please enter a diagnosis assessment');
            return;
        }

        addRecordMutation.mutate({
            patientId: selectedPatient._id,
            ...formData
        });
    };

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
                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Add Medical Record</h1>
                            <p className="text-gray-500 mt-1">Record a new consultation or clinical observation.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                        {/* Patient Selection side */}
                        <div className="space-y-6">
                            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                                <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                                    <User size={20} className="text-primary" />
                                    Select Patient
                                </h3>
                                <div className="relative mb-4">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="text"
                                        placeholder="Search patients..."
                                        className="w-full pl-10 pr-4 py-2 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-primary/20 outline-none text-sm font-bold transition"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                                <div className="max-h-[400px] overflow-y-auto space-y-2 pr-2">
                                    {isLoading ? (
                                        <p className="text-center text-gray-400 py-4 font-bold">Loading...</p>
                                    ) : filteredPatients.length > 0 ? (
                                        filteredPatients.map(p => (
                                            <button
                                                key={p._id}
                                                onClick={() => setSelectedPatient(p)}
                                                className={`w-full flex items-center gap-3 p-3 rounded-2xl transition border ${selectedPatient?._id === p._id
                                                        ? 'bg-primary/5 border-primary/20 ring-1 ring-primary/20'
                                                        : 'bg-white border-transparent hover:bg-gray-50'
                                                    }`}
                                            >
                                                <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                                                    {p.avatar ? (
                                                        <img src={p.avatar} alt="" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center bg-blue-50 text-blue-500 font-black">
                                                            {p.name?.charAt(0)}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="text-left">
                                                    <p className="text-sm font-extrabold text-gray-900">{p.name}</p>
                                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-tighter">{p.email}</p>
                                                </div>
                                            </button>
                                        ))
                                    ) : (
                                        <p className="text-center text-gray-400 py-4 text-xs font-bold uppercase tracking-widest">No patients found</p>
                                    )}
                                </div>
                            </div>

                            {selectedPatient && (
                                <div className="bg-indigo-900 rounded-3xl p-8 text-white relative overflow-hidden">
                                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                                    <h3 className="text-xl font-black mb-4">Selected Patient</h3>
                                    <div className="space-y-2 opacity-80 font-bold text-sm">
                                        <p>Name: {selectedPatient.name}</p>
                                        <p>Email: {selectedPatient.email}</p>
                                        <p>ID: #{selectedPatient._id.slice(-6).toUpperCase()}</p>
                                    </div>
                                    <button
                                        onClick={() => setSelectedPatient(null)}
                                        className="mt-6 text-xs font-black uppercase tracking-widest text-indigo-200 hover:text-white transition"
                                    >
                                        Change Patient
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Record Form */}
                        <div className="xl:col-span-2">
                            <form onSubmit={handleSubmit} className="space-y-8">
                                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-6">
                                    <div className="flex items-center gap-3 mb-2">
                                        <ClipboardList className="text-primary" size={24} />
                                        <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">Clinical Details</h3>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Consultation Date</label>
                                            <div className="relative">
                                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                                <input
                                                    type="date"
                                                    required
                                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 outline-none font-bold text-gray-700 transition"
                                                    value={formData.date}
                                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Condition/Title</label>
                                            <div className="relative">
                                                <Activity className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                                <input
                                                    type="text"
                                                    required
                                                    placeholder="e.g. Chronic Back Pain"
                                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 outline-none font-bold text-gray-700 transition"
                                                    value={formData.condition}
                                                    onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Diagnosis & Assessment</label>
                                        <textarea
                                            required
                                            rows="4"
                                            placeholder="Detailed medical assessment..."
                                            className="w-full p-6 bg-gray-50 rounded-3xl border-none focus:ring-2 focus:ring-primary/20 outline-none font-medium text-gray-700 transition resize-none leading-relaxed"
                                            value={formData.diagnosis}
                                            onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                                        ></textarea>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Recommended Treatment/Plan</label>
                                        <textarea
                                            required
                                            rows="3"
                                            placeholder="Steps for recovery, prescribed therapy..."
                                            className="w-full p-6 bg-gray-50 rounded-3xl border-none focus:ring-2 focus:ring-primary/20 outline-none font-medium text-gray-700 transition resize-none leading-relaxed"
                                            value={formData.treatment}
                                            onChange={(e) => setFormData({ ...formData, treatment: e.target.value })}
                                        ></textarea>
                                    </div>

                                    <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-start gap-3">
                                        <AlertCircle size={20} className="text-blue-500 shrink-0 mt-0.5" />
                                        <p className="text-xs font-bold text-blue-700 opacity-80 leading-relaxed">
                                            This record will be added to the patient's medical history. Please ensure accuracy as this data may be shared with other practitioners or used for emergency care.
                                        </p>
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => navigate(-1)}
                                            className="flex-1 py-4 px-8 bg-white border border-gray-200 text-gray-500 font-black rounded-2xl hover:bg-gray-50 transition uppercase tracking-tight"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={addRecordMutation.isPending || !selectedPatient}
                                            className="flex-[2] py-4 px-8 bg-primary text-white font-black rounded-2xl shadow-xl shadow-primary/30 hover:bg-primary/90 transition flex items-center justify-center gap-3 group uppercase tracking-tight disabled:opacity-50"
                                        >
                                            <Save size={20} className="group-hover:scale-110 transition" />
                                            {addRecordMutation.isPending ? 'Saving Record...' : 'Save Patient Record'}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AddPatientRecord;
