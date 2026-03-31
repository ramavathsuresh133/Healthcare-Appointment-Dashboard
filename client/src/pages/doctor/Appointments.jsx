import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  Clock,
  User,
  Users,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  MoreVertical,
  MessageSquare,
  Clipboard,
  Filter,
  FileText,
  Plus,
  Trash2,
  Pill,
  X,
  Video
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { appointmentService } from '../../services/appointmentService';
import { prescriptionService } from '../../services/prescriptionService';
import { useNavigate } from 'react-router-dom';
import { messageService } from '../../services/messageService';

const EMPTY_MED = { name: '', dosage: '', frequency: '', duration: '' };

const DoctorAppointments = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [searchTerm, setSearchTerm] = useState('');
  const [prescribeApt, setPrescribeApt] = useState(null); // appointment to prescribe for
  const [rxForm, setRxForm] = useState({
    diagnosis: '',
    instructions: '',
    followUpDate: '',
    medications: [{ ...EMPTY_MED }]
  });
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['doctorAppointments', activeTab],
    queryFn: () => {
      if (activeTab === 'upcoming') {
        return appointmentService.getAppointments({ upcoming: true });
      } else if (activeTab === 'pending') {
        // Fetch upcoming (pending+confirmed) and filter client-side for pending only
        return appointmentService.getAppointments({ upcoming: true });
      } else if (activeTab === 'completed') {
        return appointmentService.getAppointments({ status: 'completed' });
      } else {
        return appointmentService.getAppointments({ status: activeTab });
      }
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => appointmentService.updateAppointmentStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries(['doctorAppointments']);
      toast.success('Appointment status updated');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  });

  const createRxMutation = useMutation({
    mutationFn: (data) => prescriptionService.createPrescription(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['doctorAppointments']);
      queryClient.invalidateQueries(['doctorPrescriptions']);
      toast.success('Prescription issued successfully!');
      setPrescribeApt(null);
      setRxForm({ diagnosis: '', instructions: '', followUpDate: '', medications: [{ ...EMPTY_MED }] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create prescription')
  });

  const rawAppointments = data?.data?.data || [];
  // When on Pending tab, further filter to only show pending status
  const appointments = activeTab === 'pending'
    ? rawAppointments.filter(apt => apt.status === 'pending')
    : rawAppointments;
  const filteredAppointments = appointments.filter(apt =>
    apt.patientId?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleMedChange = (idx, field, value) => {
    const meds = [...rxForm.medications];
    meds[idx][field] = value;
    setRxForm(f => ({ ...f, medications: meds }));
  };

  const handleCreateRx = () => {
    if (!rxForm.diagnosis || !rxForm.instructions) {
      toast.error('Please fill diagnosis and instructions');
      return;
    }
    if (rxForm.medications.some(m => !m.name || !m.dosage)) {
      toast.error('All medications need a name and dosage');
      return;
    }
    createRxMutation.mutate({
      appointmentId: prescribeApt._id,
      patientId: prescribeApt.patientId?._id || prescribeApt.patientId,
      diagnosis: rxForm.diagnosis,
      instructions: rxForm.instructions,
      followUpDate: rxForm.followUpDate,
      medications: rxForm.medications
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed': return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-200">Confirmed</span>;
      case 'pending': return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-yellow-200">Pending</span>;
      case 'cancelled': return <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-200">Cancelled</span>;
      case 'completed': return <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-gray-200">Completed</span>;
      default: return <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-[10px] font-black uppercase tracking-widest">{status}</span>;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-4 md:p-8 animate-in fade-in duration-500">
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Appointment Manager</h1>
            <p className="text-gray-500 mt-1">Review and manage your patient schedule and consultation status.</p>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8">
            <div className="flex flex-col sm:flex-row items-center border-b border-gray-100 px-6">
              {['upcoming', 'completed', 'cancelled', 'pending'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-5 text-sm font-bold capitalize transition border-b-2 relative ${activeTab === tab
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                  {tab}
                  {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t-full"></div>}
                </button>
              ))}
            </div>

            <div className="p-6 bg-gray-50/30 flex flex-col sm:flex-row gap-4 border-b border-gray-50">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search by patient name..."
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary transition outline-none font-medium"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <button className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-2xl text-gray-600 font-bold hover:bg-gray-50 transition shadow-sm">
                <Filter size={18} />
                Advanced Filters
              </button>
            </div>

            <div className="p-6">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                  <p className="text-gray-500 font-bold uppercase tracking-tighter">Syncing Schedule...</p>
                </div>
              ) : filteredAppointments.length > 0 ? (
                <div className="space-y-4">
                  {filteredAppointments.map((apt) => (
                    <div
                      key={apt._id}
                      className="group flex flex-col xl:flex-row items-center justify-between p-6 rounded-3xl border border-gray-50 hover:border-primary/20 hover:bg-primary/5 transition duration-300"
                    >
                      <div className="flex flex-col sm:flex-row items-center gap-6 w-full xl:w-auto mb-6 xl:mb-0">
                        <div className="relative">
                          <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-gray-50 shadow-sm">
                            {apt.patientId?.avatar && !apt.patientId.avatar.includes('placeholder') ? (
                              <img src={apt.patientId.avatar} alt={apt.patientId.name} className="w-full h-full object-cover" />
                            ) : (
                              <Users size={32} className="text-gray-300" />
                            )}
                          </div>
                          <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-lg flex items-center justify-center shadow-md border border-gray-50">
                            <Calendar size={14} className="text-primary" />
                          </div>
                        </div>
                        <div className="text-center sm:text-left">
                          <div className="flex flex-col sm:flex-row items-center gap-2 mb-1">
                            <p className="font-black text-gray-900 text-xl group-hover:text-primary transition">{apt.patientId?.name}</p>
                            {getStatusBadge(apt.status)}
                          </div>
                          <p className="text-sm text-gray-500 font-bold mb-3 flex items-center justify-center sm:justify-start gap-2">
                            Reason: <span className="text-gray-700">{apt.reason || 'General Checkup'}</span>
                          </p>
                          <div className="flex items-center justify-center sm:justify-start gap-4">
                            <div className="flex items-center gap-1.5 text-xs text-gray-400 font-black uppercase tracking-tighter">
                              <Calendar size={14} className="text-primary" />
                              {apt.date ? new Date(apt.date).toLocaleDateString() : '—'}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-gray-400 font-black uppercase tracking-tighter">
                              <Clock size={14} className="text-primary" />
                              {apt.timeSlot || apt.time || '—'}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center gap-3 w-full xl:w-auto justify-end">
                        {/* Chat */}
                        {['confirmed', 'completed'].includes(apt.status) && (
                          <button
                            onClick={async () => {
                              try {
                                const res = await messageService.getOrCreateConversation(apt.patientId._id);
                                queryClient.invalidateQueries(['conversations']);
                                navigate('/doctor/chat', { state: { conversationId: res.data.data._id } });
                              } catch {
                                toast.error('Failed to start chat');
                              }
                            }}
                            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-white border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition flex items-center justify-center gap-2 text-sm"
                          >
                            <MessageSquare size={18} />
                            Chat
                          </button>
                        )}

                        {/* Video Call */}
                        {apt.status === 'confirmed' && (
                          <button
                            onClick={() => {
                              navigate(`/doctor/video-call/${apt._id}`, {
                                state: {
                                  targetId: apt.patientId._id,
                                  targetName: apt.patientId.name,
                                }
                              });
                            }}
                            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-green-500 text-white font-bold hover:bg-green-600 transition shadow-lg shadow-green-200 flex items-center justify-center gap-2 text-sm"
                          >
                            <Video size={18} />
                            Call
                          </button>
                        )}

                        {/* Prescribe button — opens inline modal */}
                        {['pending', 'confirmed', 'completed'].includes(apt.status) && !apt.prescriptionId && (
                          <button
                            onClick={() => { setPrescribeApt(apt); }}
                            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary font-bold hover:bg-primary/20 transition flex items-center justify-center gap-2 text-sm"
                          >
                            <FileText size={18} />
                            Prescribe
                          </button>
                        )}

                        <button className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-white border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition flex items-center justify-center gap-2 text-sm">
                          <Clipboard size={18} />
                          Details
                        </button>

                        {/* Accept pending */}
                        {apt.status === 'pending' && (
                          <button
                            onClick={() => updateStatusMutation.mutate({ id: apt._id, status: 'confirmed' })}
                            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-green-500 text-white font-black hover:bg-green-600 transition shadow-lg shadow-green-200 flex items-center justify-center gap-2 text-sm"
                          >
                            <CheckCircle size={18} />
                            Accept
                          </button>
                        )}

                        {/* Mark as Complete */}
                        {apt.status === 'confirmed' && (
                          <button
                            onClick={() => updateStatusMutation.mutate({ id: apt._id, status: 'completed' })}
                            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-primary text-white font-black hover:bg-primary/90 transition shadow-lg shadow-primary/20 flex items-center justify-center gap-2 text-sm"
                          >
                            <CheckCircle size={18} />
                            Complete
                          </button>
                        )}

                        {/* Cancel */}
                        {['pending', 'confirmed'].includes(apt.status) && (
                          <button
                            onClick={() => {
                              if (window.confirm('Decline this appointment?')) {
                                updateStatusMutation.mutate({ id: apt._id, status: 'cancelled' });
                              }
                            }}
                            className="w-full sm:w-auto p-3 rounded-2xl bg-red-50 text-red-500 hover:bg-red-100 transition"
                          >
                            <XCircle size={20} />
                          </button>
                        )}

                        <button className="p-3 text-gray-300 hover:text-gray-500 transition hidden sm:block">
                          <MoreVertical size={20} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-24 bg-gray-50/50 rounded-3xl border-2 border-dashed border-gray-200">
                  <div className="bg-white w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                    <AlertCircle size={40} className="text-gray-200" />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900 tracking-tight">No {activeTab} appointments</h3>
                  <p className="text-gray-500 mt-2 font-bold uppercase text-xs tracking-widest">Your schedule is currently clear</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Inline Create Prescription Modal */}
      {prescribeApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setPrescribeApt(null)} />
          <div className="relative bg-white rounded-[32px] shadow-2xl w-full max-w-2xl p-8 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
                  <FileText size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-gray-900">Issue Prescription</h2>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                    Patient: {prescribeApt.patientId?.name}
                  </p>
                </div>
              </div>
              <button onClick={() => setPrescribeApt(null)} className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Diagnosis *</label>
                <input
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 focus:bg-white focus:border-primary outline-none font-bold text-gray-700"
                  placeholder="e.g. Hypertension Stage 1"
                  value={rxForm.diagnosis}
                  onChange={(e) => setRxForm(f => ({ ...f, diagnosis: e.target.value }))}
                />
              </div>

              {/* Medications */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Medications *</label>
                  <button
                    onClick={() => setRxForm(f => ({ ...f, medications: [...f.medications, { ...EMPTY_MED }] }))}
                    className="text-xs font-black text-primary flex items-center gap-1 hover:underline"
                  >
                    <Plus size={14} /> Add Medication
                  </button>
                </div>
                <div className="space-y-3">
                  {rxForm.medications.map((med, idx) => (
                    <div key={idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 relative">
                      {rxForm.medications.length > 1 && (
                        <button
                          onClick={() => setRxForm(f => ({ ...f, medications: f.medications.filter((_, i) => i !== idx) }))}
                          className="absolute top-3 right-3 p-1 text-red-300 hover:text-red-500 transition"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                      <div className="grid grid-cols-2 gap-3">
                        {[['name', 'Medicine Name', 'e.g. Amlodipine'], ['dosage', 'Dosage', 'e.g. 5mg'], ['frequency', 'Frequency', 'e.g. Once daily'], ['duration', 'Duration', 'e.g. 30 days']].map(([field, label, placeholder]) => (
                          <div key={field}>
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 block">{label}</label>
                            <input
                              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white focus:border-primary outline-none font-bold text-gray-700 text-sm"
                              placeholder={placeholder}
                              value={med[field]}
                              onChange={(e) => handleMedChange(idx, field, e.target.value)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Instructions *</label>
                <textarea
                  rows={3}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 focus:bg-white focus:border-primary outline-none font-bold text-gray-700 resize-none"
                  placeholder="Special instructions for the patient..."
                  value={rxForm.instructions}
                  onChange={(e) => setRxForm(f => ({ ...f, instructions: e.target.value }))}
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Follow-Up Date (Optional)</label>
                <input
                  type="date"
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 focus:bg-white focus:border-primary outline-none font-bold text-gray-700"
                  value={rxForm.followUpDate}
                  onChange={(e) => setRxForm(f => ({ ...f, followUpDate: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setPrescribeApt(null)}
                className="flex-1 py-4 rounded-2xl border-2 border-gray-100 text-gray-600 font-black hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateRx}
                disabled={createRxMutation.isPending}
                className="flex-1 py-4 bg-primary text-white rounded-2xl font-black hover:bg-primary/90 transition shadow-xl shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {createRxMutation.isPending ? (
                  <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Creating...</>
                ) : (
                  <><CheckCircle size={18} /> Issue Prescription</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorAppointments;
