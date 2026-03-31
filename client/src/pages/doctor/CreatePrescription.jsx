import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
    Clipboard,
    User,
    Plus,
    Trash2,
    Save,
    X,
    AlertCircle,
    FileText,
    Calendar,
    CheckCircle,
    ArrowLeft
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { appointmentService } from '../../services/appointmentService';
import { prescriptionService } from '../../services/prescriptionService';

const CreatePrescription = () => {
    const { appointmentId } = useParams();
    const navigate = useNavigate();
    const [diagnosis, setDiagnosis] = useState('');
    const [instructions, setInstructions] = useState('');
    const [followUpDate, setFollowUpDate] = useState('');
    const [medications, setMedications] = useState([
        { name: '', dosage: '', duration: '', frequency: '' }
    ]);

    const { data: aptData, isLoading } = useQuery({
        queryKey: ['appointmentForPrescription', appointmentId],
        queryFn: () => appointmentService.getAppointmentById(appointmentId),
        enabled: !!appointmentId
    });

    const appointment = aptData?.data?.data;

    const createMutation = useMutation({
        mutationFn: (data) => prescriptionService.createPrescription(data),
        onSuccess: () => {
            toast.success('Prescription created successfully!');
            navigate('/doctor/prescriptions');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to create prescription');
        }
    });

    const handleAddMedication = () => {
        setMedications([...medications, { name: '', dosage: '', duration: '', frequency: '' }]);
    };

    const handleRemoveMedication = (index) => {
        const newMedications = medications.filter((_, i) => i !== index);
        setMedications(newMedications);
    };

    const handleMedicationChange = (index, field, value) => {
        const newMedications = [...medications];
        newMedications[index][field] = value;
        setMedications(newMedications);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (medications.some(m => !m.name || !m.dosage)) {
            toast.error('Please fill in all medication details');
            return;
        }
        createMutation.mutate({
            appointmentId,
            patientId: appointment.patientId._id,
            diagnosis,
            instructions,
            followUpDate,
            medications
        });
    };

    if (isLoading) {
        return (
            <div className="flex min-h-screen bg-gray-50/50">
                <Sidebar />
                <div className="flex-1 flex flex-col items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gray-50/50">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center gap-4 mb-8">
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 hover:bg-white rounded-xl transition text-gray-400 hover:text-primary border border-transparent hover:border-gray-100"
                        >
                            <ArrowLeft size={24} />
                        </button>
                        <div>
                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Generate Prescription</h1>
                            <p className="text-gray-500 mt-1">New medical record for appointment #{appointmentId?.slice(-6)}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                        <div className="xl:col-span-2 space-y-8">
                            {/* Patient Info Header */}
                            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col sm:flex-row items-center gap-6">
                                <div className="w-20 h-20 rounded-2xl bg-gray-100 overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
                                    {appointment?.patientId?.avatar ? (
                                        <img src={appointment.patientId.avatar} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-blue-50 text-blue-500">
                                            <User size={32} />
                                        </div>
                                    )}
                                </div>
                                <div className="text-center sm:text-left flex-1">
                                    <h2 className="text-2xl font-black text-gray-900">{appointment?.patientId?.name}</h2>
                                    <div className="flex flex-wrap justify-center sm:justify-start gap-4 mt-2">
                                        <span className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                                            <Calendar size={14} className="text-primary" />
                                            Appointment: {new Date(appointment?.date).toLocaleDateString()}
                                        </span>
                                        <span className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                                            <FileText size={14} className="text-primary" />
                                            Reason: {appointment?.reason || 'Consultation'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Prescription Form */}
                            <form onSubmit={handleSubmit} className="space-y-8">
                                {/* Diagnosis */}
                                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                                    <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2 uppercase tracking-tight">
                                        <AlertCircle className="text-primary" size={24} />
                                        Diagnosis & Clinical Assessment
                                    </h3>
                                    <textarea
                                        required
                                        className="w-full p-6 rounded-3xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none font-medium text-gray-700 transition resize-none leading-relaxed"
                                        rows="4"
                                        placeholder="Enter the medical diagnosis..."
                                        value={diagnosis}
                                        onChange={(e) => setDiagnosis(e.target.value)}
                                    ></textarea>
                                </div>

                                {/* Medications */}
                                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                                    <div className="flex justify-between items-center mb-6">
                                        <h3 className="text-xl font-black text-gray-900 flex items-center gap-2 uppercase tracking-tight">
                                            <Clipboard className="text-primary" size={24} />
                                            Medications
                                        </h3>
                                        <button
                                            type="button"
                                            onClick={handleAddMedication}
                                            className="p-2 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition flex items-center gap-2 text-sm font-black uppercase tracking-tighter"
                                        >
                                            <Plus size={18} />
                                            Add Medication
                                        </button>
                                    </div>

                                    <div className="space-y-4">
                                        {medications.map((med, idx) => (
                                            <div key={idx} className="p-6 bg-gray-50 rounded-3xl border border-gray-100 relative group animate-in slide-in-from-right-4 duration-300">
                                                {medications.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveMedication(idx)}
                                                        className="absolute -top-2 -right-2 p-2 bg-white text-red-500 rounded-xl shadow-md border border-red-50 opacity-0 group-hover:opacity-100 transition"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                                    <div className="space-y-1">
                                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Medication Name</label>
                                                        <input
                                                            required
                                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:bg-white outline-none font-bold text-gray-700 text-sm"
                                                            placeholder="e.g. Paracetamol"
                                                            value={med.name}
                                                            onChange={(e) => handleMedicationChange(idx, 'name', e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Dosage</label>
                                                        <input
                                                            required
                                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:bg-white outline-none font-bold text-gray-700 text-sm"
                                                            placeholder="e.g. 500mg"
                                                            value={med.dosage}
                                                            onChange={(e) => handleMedicationChange(idx, 'dosage', e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Frequency</label>
                                                        <input
                                                            required
                                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:bg-white outline-none font-bold text-gray-700 text-sm"
                                                            placeholder="e.g. 2 times a day"
                                                            value={med.frequency}
                                                            onChange={(e) => handleMedicationChange(idx, 'frequency', e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Duration</label>
                                                        <input
                                                            required
                                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:bg-white outline-none font-bold text-gray-700 text-sm"
                                                            placeholder="e.g. 5 days"
                                                            value={med.duration}
                                                            onChange={(e) => handleMedicationChange(idx, 'duration', e.target.value)}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Instructions */}
                                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                                    <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2 uppercase tracking-tight">
                                        <FileText className="text-primary" size={24} />
                                        Special Instructions
                                    </h3>
                                    <textarea
                                        required
                                        className="w-full p-6 rounded-3xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none font-medium text-gray-700 transition resize-none leading-relaxed"
                                        rows="3"
                                        placeholder="e.g. Take after meals, Avoid cold water..."
                                        value={instructions}
                                        onChange={(e) => setInstructions(e.target.value)}
                                    ></textarea>
                                </div>

                                <div className="flex gap-4">
                                    <button
                                        type="button"
                                        onClick={() => navigate(-1)}
                                        className="flex-1 py-4 px-8 bg-white border border-gray-200 text-gray-500 font-black rounded-2xl hover:bg-gray-50 transition uppercase tracking-tight"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={createMutation.isPending}
                                        className="flex-[2] py-4 px-8 bg-primary text-white font-black rounded-2xl shadow-xl shadow-primary/30 hover:bg-primary/90 transition flex items-center justify-center gap-3 group uppercase tracking-tight"
                                    >
                                        <Save size={20} className="group-hover:scale-110 transition" />
                                        {createMutation.isPending ? 'Generating...' : 'Finalize & Save Prescription'}
                                    </button>
                                </div>
                            </form>
                        </div>

                        <div className="space-y-6">
                            {/* Follow up Card */}
                            <div className="bg-indigo-900 rounded-3xl p-8 text-white relative overflow-hidden">
                                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                                <h3 className="text-xl font-black mb-6 flex items-center gap-2 uppercase tracking-tight">
                                    <Calendar size={24} className="text-indigo-400" />
                                    Follow Up
                                </h3>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-indigo-300 uppercase tracking-widest block ml-1">Schedule Visit (Optional)</label>
                                    <input
                                        type="date"
                                        className="w-full p-4 bg-white/10 border border-white/20 rounded-2xl text-white outline-none focus:bg-white/20 transition font-bold"
                                        value={followUpDate}
                                        onChange={(e) => setFollowUpDate(e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* Guidelines */}
                            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                                <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2 uppercase tracking-tight">
                                    <CheckCircle className="text-green-500" size={24} />
                                    Prescribing Tips
                                </h3>
                                <ul className="space-y-4">
                                    <li className="flex gap-3 text-sm font-bold text-gray-600 italic">
                                        <span className="shrink-0">•</span>
                                        Always specify concentration (mg/ml).
                                    </li>
                                    <li className="flex gap-3 text-sm font-bold text-gray-600 italic">
                                        <span className="shrink-0">•</span>
                                        Duration should be clear (days/weeks).
                                    </li>
                                    <li className="flex gap-3 text-sm font-bold text-gray-600 italic">
                                        <span className="shrink-0">•</span>
                                        Digital signatures will be applied automatically.
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default CreatePrescription;
