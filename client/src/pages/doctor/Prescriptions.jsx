import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Clipboard,
  Search,
  FileText,
  Download,
  Eye,
  Plus,
  Calendar,
  Filter,
  Users,
  AlertCircle,
  X,
  Pill,
  CheckCircle,
  Trash2,
  MessageSquare
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { prescriptionService } from '../../services/prescriptionService';
import { appointmentService } from '../../services/appointmentService';
import { messageService } from '../../services/messageService';

const EMPTY_MED = { name: '', dosage: '', frequency: '', duration: '' };

const DoctorPrescriptions = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [showView, setShowView] = useState(null); // prescription object
  const [form, setForm] = useState({
    appointmentId: '',
    patientId: '',
    diagnosis: '',
    instructions: '',
    followUpDate: '',
    medications: [{ ...EMPTY_MED }]
  });

  const queryClient = useQueryClient();

  // Local state for appointments dropdown
  const [allApts, setAllApts] = useState([]);
  const [aptsLoading, setAptsLoading] = useState(false);

  // Fetch ALL doctor appointments whenever the modal opens
  useEffect(() => {
    if (!showCreate) return;
    setAptsLoading(true);
    appointmentService.getAppointments()
      .then(res => {
        const list = res?.data?.data || [];
        setAllApts(list);
      })
      .catch(() => setAllApts([]))
      .finally(() => setAptsLoading(false));
  }, [showCreate]);

  const { data, isLoading } = useQuery({
    queryKey: ['doctorPrescriptions'],
    queryFn: () => prescriptionService.getPrescriptions()
  });

  const prescriptions = data?.data?.data || [];

  const filteredPrescriptions = prescriptions.filter(pre =>
    pre.patientId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pre.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const createMutation = useMutation({
    mutationFn: (data) => prescriptionService.createPrescription(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['doctorPrescriptions']);
      toast.success('Prescription created and sent to patient!');
      setShowCreate(false);
      setForm({ appointmentId: '', patientId: '', diagnosis: '', instructions: '', followUpDate: '', medications: [{ ...EMPTY_MED }] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create prescription')
  });

  const handleAppointmentSelect = (e) => {
    const aptId = e.target.value;
    const apt = allApts.find(a => a._id === aptId);
    setForm(f => ({
      ...f,
      appointmentId: aptId,
      patientId: apt?.patientId?._id || apt?.patientId || ''
    }));
  };

  const handleMedChange = (idx, field, value) => {
    const meds = [...form.medications];
    meds[idx][field] = value;
    setForm(f => ({ ...f, medications: meds }));
  };

  const addMedication = () => setForm(f => ({ ...f, medications: [...f.medications, { ...EMPTY_MED }] }));
  const removeMedication = (idx) => setForm(f => ({ ...f, medications: f.medications.filter((_, i) => i !== idx) }));

  const handleCreate = () => {
    if (!form.appointmentId || !form.patientId || !form.diagnosis || !form.instructions) {
      toast.error('Please fill all required fields');
      return;
    }
    if (form.medications.some(m => !m.name || !m.dosage)) {
      toast.error('All medications need a name and dosage');
      return;
    }
    createMutation.mutate(form);
  };

  const handleDownload = async (pre) => {
    try {
      const res = await prescriptionService.downloadPDF(pre._id);
      const blob = new Blob([res.data], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prescription_${pre._id}.html`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Download failed');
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
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Prescription Records</h1>
              <p className="text-gray-500 mt-1">Access all issued medical prescriptions and patient history.</p>
            </div>
            <button
              onClick={() => setShowCreate(true)}
              className="px-6 py-3 bg-primary text-white rounded-2xl font-black hover:bg-primary/90 transition shadow-xl shadow-primary/20 flex items-center gap-2 group"
            >
              <Plus size={20} className="group-hover:rotate-90 transition duration-300" />
              New Prescription
            </button>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 bg-gray-50/30 flex flex-col sm:flex-row gap-4 border-b border-gray-100">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search by patient or diagnosis..."
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary transition outline-none font-medium"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <button className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-2xl text-gray-600 font-bold hover:bg-gray-50 transition shadow-sm">
                <Filter size={18} />
                Sort By
              </button>
            </div>

            <div className="overflow-x-auto">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                  <p className="text-gray-500 font-bold tracking-tight">Loading Records...</p>
                </div>
              ) : filteredPrescriptions.length > 0 ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] border-b border-gray-100">
                      <th className="px-8 py-5">Prescription ID</th>
                      <th className="px-6 py-5">Patient Details</th>
                      <th className="px-6 py-5">Primary Diagnosis</th>
                      <th className="px-6 py-5">Issue Date</th>
                      <th className="px-8 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredPrescriptions.map((pre) => (
                      <tr key={pre._id} className="hover:bg-primary/5 transition group">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100">
                              <FileText size={18} />
                            </div>
                            <span className="font-bold text-gray-600 text-sm">#{pre._id?.slice(-8).toUpperCase()}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-gray-100 overflow-hidden flex items-center justify-center">
                              {pre.patientId?.avatar && !pre.patientId.avatar.includes('placeholder') ? (
                                <img src={pre.patientId.avatar} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <Users size={16} className="text-gray-400" />
                              )}
                            </div>
                            <span className="font-extrabold text-gray-900 group-hover:text-primary transition">{pre.patientId?.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <p className="text-sm font-bold text-gray-700 max-w-[200px] truncate">{pre.diagnosis}</p>
                          <p className="text-[10px] text-gray-400 font-black uppercase tracking-tight mt-0.5">
                            {pre.medications?.length} Medication(s)
                          </p>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2 text-sm font-bold text-gray-500">
                            <Calendar size={14} className="text-gray-300" />
                            {new Date(pre.prescribedDate || pre.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={async () => {
                                try {
                                  const res = await messageService.getOrCreateConversation(pre.patientId._id);
                                  navigate('/doctor/chat', { state: { conversationId: res.data.data._id } });
                                } catch (error) {
                                  toast.error('Failed to start chat');
                                }
                              }}
                              className="p-2.5 text-primary hover:bg-primary/5 rounded-xl transition shadow-sm border border-primary/10"
                              title="Message Patient"
                            >
                              <MessageSquare size={18} />
                            </button>
                            <button
                              onClick={() => setShowView(pre)}
                              className="p-2.5 text-gray-400 hover:text-primary hover:bg-white rounded-xl transition shadow-sm border border-transparent hover:border-primary/20"
                            >
                              <Eye size={18} />
                            </button>
                            <button
                              onClick={() => handleDownload(pre)}
                              className="p-2.5 text-gray-400 hover:text-green-500 hover:bg-white rounded-xl transition shadow-sm border border-transparent hover:border-green-200"
                            >
                              <Download size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-24 bg-gray-50/50 flex flex-col items-center">
                  <div className="bg-white w-20 h-20 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                    <Clipboard size={40} className="text-gray-200" />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900 tracking-tight">No prescriptions yet</h3>
                  <p className="text-gray-500 mt-2 font-bold uppercase text-xs tracking-widest mb-6">Start by creating one for your patients</p>
                  <button
                    onClick={() => setShowCreate(true)}
                    className="px-6 py-3 bg-primary text-white rounded-2xl font-black hover:bg-primary/90 transition shadow-xl shadow-primary/20 flex items-center gap-2"
                  >
                    <Plus size={18} /> Create First Prescription
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 bg-indigo-50/50 border border-indigo-100 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-center md:text-left">
              <div className="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm flex-shrink-0">
                <AlertCircle size={28} />
              </div>
              <div>
                <h4 className="font-black text-indigo-900">Safety Guidelines</h4>
                <p className="text-sm font-bold text-indigo-700 opacity-70">Always verify patient allergies and pregnancy status before issuing new medications.</p>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Create Prescription Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowCreate(false)} />
          <div className="relative bg-white rounded-[32px] shadow-2xl w-full max-w-2xl p-8 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
                  <FileText size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-gray-900">New Prescription</h2>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">For any active appointment</p>
                </div>
              </div>
              <button onClick={() => setShowCreate(false)} className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400">
                <X size={20} />
              </button>
            </div>

            {/* Appointment & Patient */}
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Select Appointment *</label>
                <select
                  value={form.appointmentId}
                  onChange={handleAppointmentSelect}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 focus:bg-white focus:border-primary outline-none font-bold text-gray-700"
                  disabled={aptsLoading}
                >
                  <option value="">{aptsLoading ? 'Loading appointments...' : '-- Pick an appointment --'}</option>
                  {allApts.map(apt => (
                    <option key={apt._id} value={apt._id}>
                      {apt.patientId?.name || 'Patient'} — {apt.status?.toUpperCase()} — {apt.date ? new Date(apt.date).toLocaleDateString() : ''} {apt.timeSlot || apt.time || ''}
                    </option>
                  ))}
                </select>
                {!aptsLoading && allApts.length === 0 && (
                  <p className="text-xs text-orange-500 font-bold mt-2">No appointments found. Book an appointment first.</p>
                )}

              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Diagnosis *</label>
                <input
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 focus:bg-white focus:border-primary outline-none font-bold text-gray-700"
                  placeholder="e.g. Type 2 Diabetes Mellitus"
                  value={form.diagnosis}
                  onChange={(e) => setForm(f => ({ ...f, diagnosis: e.target.value }))}
                />
              </div>

              {/* Medications */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Medications *</label>
                  <button onClick={addMedication} className="text-xs font-black text-primary flex items-center gap-1 hover:underline">
                    <Plus size={14} /> Add Medication
                  </button>
                </div>
                <div className="space-y-3">
                  {form.medications.map((med, idx) => (
                    <div key={idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 relative">
                      {form.medications.length > 1 && (
                        <button onClick={() => removeMedication(idx)} className="absolute top-3 right-3 p-1 text-red-300 hover:text-red-500 transition">
                          <Trash2 size={14} />
                        </button>
                      )}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 block">Medicine Name</label>
                          <input
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white focus:border-primary outline-none font-bold text-gray-700 text-sm"
                            placeholder="e.g. Metformin"
                            value={med.name}
                            onChange={(e) => handleMedChange(idx, 'name', e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 block">Dosage</label>
                          <input
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white focus:border-primary outline-none font-bold text-gray-700 text-sm"
                            placeholder="e.g. 500mg"
                            value={med.dosage}
                            onChange={(e) => handleMedChange(idx, 'dosage', e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 block">Frequency</label>
                          <input
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white focus:border-primary outline-none font-bold text-gray-700 text-sm"
                            placeholder="e.g. Twice daily"
                            value={med.frequency}
                            onChange={(e) => handleMedChange(idx, 'frequency', e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 block">Duration</label>
                          <input
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white focus:border-primary outline-none font-bold text-gray-700 text-sm"
                            placeholder="e.g. 30 days"
                            value={med.duration}
                            onChange={(e) => handleMedChange(idx, 'duration', e.target.value)}
                          />
                        </div>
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
                  value={form.instructions}
                  onChange={(e) => setForm(f => ({ ...f, instructions: e.target.value }))}
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Follow-Up Date (Optional)</label>
                <input
                  type="date"
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 focus:bg-white focus:border-primary outline-none font-bold text-gray-700"
                  value={form.followUpDate}
                  onChange={(e) => setForm(f => ({ ...f, followUpDate: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setShowCreate(false)}
                className="flex-1 py-4 rounded-2xl border-2 border-gray-100 text-gray-600 font-black hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={createMutation.isPending}
                className="flex-1 py-4 bg-primary text-white rounded-2xl font-black hover:bg-primary/90 transition shadow-xl shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {createMutation.isPending ? (
                  <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Creating...</>
                ) : (
                  <><CheckCircle size={18} /> Issue Prescription</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Prescription Modal */}
      {showView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowView(null)} />
          <div className="relative bg-white rounded-[32px] shadow-2xl w-full max-w-lg p-8 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-gray-900">Prescription Details</h2>
              <button onClick={() => setShowView(null)} className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Rx ID</span>
                <span className="font-black text-gray-900">#{showView._id?.slice(-8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Patient</span>
                <span className="font-black text-gray-900">{showView.patientId?.name}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-blue-50 rounded-2xl">
                <span className="text-xs font-black text-blue-400 uppercase tracking-widest">Diagnosis</span>
                <span className="font-black text-blue-900">{showView.diagnosis}</span>
              </div>
              <div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Medications</p>
                <div className="space-y-2">
                  {showView.medications?.map((med, i) => (
                    <div key={i} className="p-4 bg-gray-50 rounded-2xl flex items-start gap-3">
                      <Pill size={18} className="text-primary mt-0.5 shrink-0" />
                      <div>
                        <p className="font-black text-gray-900">{med.name} — {med.dosage}</p>
                        <p className="text-xs font-bold text-gray-400">{med.frequency} · {med.duration}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {showView.instructions && (
                <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100">
                  <p className="text-xs font-black text-orange-400 uppercase tracking-widest mb-1">Instructions</p>
                  <p className="text-sm font-bold text-orange-900">{showView.instructions}</p>
                </div>
              )}
            </div>
            <button
              onClick={() => handleDownload(showView)}
              className="w-full mt-6 py-4 bg-primary text-white rounded-2xl font-black hover:bg-primary/90 transition shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
            >
              <Download size={18} /> Download Prescription
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorPrescriptions;
