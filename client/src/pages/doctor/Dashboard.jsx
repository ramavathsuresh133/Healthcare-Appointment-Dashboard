import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  Calendar,
  Clock,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  MoreVertical,
  Activity,
  CheckCircle,
  XCircle,
  Stethoscope,
  FileText,
  Plus,
  Trash2,
  X
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { useAuthStore } from '../../store/authStore';
import { doctorService } from '../../services/doctorService';
import { appointmentService } from '../../services/appointmentService';
import { prescriptionService } from '../../services/prescriptionService';

const EMPTY_MED = { name: '', dosage: '', frequency: '', duration: '' };

const DoctorDashboard = () => {
  const { user } = useAuthStore();
  const today = new Date().toISOString().split('T')[0];
  const queryClient = useQueryClient();
  const [prescribeApt, setPrescribeApt] = useState(null);
  const [rxForm, setRxForm] = useState({ diagnosis: '', instructions: '', followUpDate: '', medications: [{ ...EMPTY_MED }] });

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['doctorStats'],
    queryFn: () => doctorService.getDoctorStats()
  });

  const { data: appointmentData, isLoading: aptLoading } = useQuery({
    queryKey: ['todayAppointments'],
    queryFn: () => appointmentService.getAppointments({ date: today })
  });

  const { data: earningsData } = useQuery({
    queryKey: ['doctorEarnings'],
    queryFn: () => doctorService.getDoctorEarnings()
  });

  const { data: insightsData } = useQuery({
    queryKey: ['doctorInsights'],
    queryFn: () => doctorService.getDoctorInsights()
  });

  const { data: pendingTasksData } = useQuery({
    queryKey: ['pendingTasks'],
    queryFn: () => doctorService.getPendingTasks()
  });

  const navigate = useNavigate();

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => appointmentService.updateAppointmentStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries(['todayAppointments']);
      queryClient.invalidateQueries(['doctorAppointments']);
      queryClient.invalidateQueries(['doctorStats']);
      toast.success('Appointment updated!');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Update failed')
  });

  const createRxMutation = useMutation({
    mutationFn: (data) => prescriptionService.createPrescription(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['todayAppointments']);
      queryClient.invalidateQueries(['doctorPrescriptions']);
      toast.success('Prescription issued!');
      setPrescribeApt(null);
      setRxForm({ diagnosis: '', instructions: '', followUpDate: '', medications: [{ ...EMPTY_MED }] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed')
  });

  const handleMedChange = (idx, field, value) => {
    const meds = [...rxForm.medications];
    meds[idx][field] = value;
    setRxForm(f => ({ ...f, medications: meds }));
  };

  const handleCreateRx = () => {
    if (!rxForm.diagnosis || !rxForm.instructions) { toast.error('Fill diagnosis & instructions'); return; }
    if (rxForm.medications.some(m => !m.name || !m.dosage)) { toast.error('All meds need name & dosage'); return; }
    createRxMutation.mutate({
      appointmentId: prescribeApt._id,
      patientId: prescribeApt.patientId?._id || prescribeApt.patientId,
      ...rxForm
    });
  };

  const stats = [
    { label: 'Total Patients', value: statsData?.data?.data?.patientsSeen || 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', trend: '+12%', isUp: true },
    { label: 'Appointments', value: statsData?.data?.data?.totalAppointments || 0, icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-50', trend: '+5%', isUp: true },
    { label: 'Avg. Rating', value: statsData?.data?.data?.averageRating || '4.8', icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50', trend: '+1.2', isUp: true },
    { label: 'Total Earnings', value: `$${earningsData?.data?.data?.totalEarnings || 0}`, icon: Activity, color: 'text-green-600', bg: 'bg-green-50', trend: '+18%', isUp: true },
  ];

  const todayAppointments = appointmentData?.data?.data || [];

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-4 md:p-8 animate-in fade-in duration-500">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Welcome, Dr. {user?.name.split(' ')[0]}!</h1>
              <p className="text-gray-500 mt-1">Here's your schedule and performance for today.</p>
            </div>
            <div className="flex gap-3">
              <button className="px-4 py-2 bg-white border border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50 transition">
                Export Data
              </button>
              <Link to="/doctor/appointments" className="px-6 py-2 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition shadow-lg shadow-primary/20">
                View Schedule
              </Link>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, idx) => (
              <div key={idx} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition">
                <div className="flex justify-between items-start mb-4">
                  <div className={`${stat.bg} ${stat.color} p-3 rounded-2xl`}>
                    <stat.icon size={24} />
                  </div>
                  <div className={`flex items-center gap-0.5 text-xs font-bold px-2 py-1 rounded-full ${stat.isUp ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                    {stat.isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {stat.trend}
                  </div>
                </div>
                <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                <p className="text-3xl font-black text-gray-900 mt-1">{statsLoading ? '...' : stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Today's Schedule */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                  <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                    <Clock size={20} className="text-primary" />
                    Today's Appointments
                  </h2>
                  <button className="text-primary font-bold text-sm hover:underline">View All</button>
                </div>
                <div className="p-6">
                  {aptLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-50 animate-pulse rounded-2xl"></div>)}
                    </div>
                  ) : todayAppointments.length > 0 ? (
                    <div className="space-y-4">
                      {todayAppointments.map((apt) => (
                        <div key={apt._id} className="flex items-center justify-between p-4 rounded-2xl border border-gray-50 hover:border-primary/20 hover:bg-primary/5 transition group">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gray-100 rounded-xl overflow-hidden shadow-sm">
                              {apt.patientId?.avatar ? (
                                <img src={apt.patientId.avatar} alt={apt.patientId.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-blue-100 text-blue-600">
                                  <Users size={20} />
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-extrabold text-gray-900">{apt.patientId?.name}</p>
                              <div className="flex items-center gap-2 text-xs text-gray-400 font-bold uppercase tracking-tighter">
                                <span>{apt.consultationType || 'In-Person'}</span>
                                <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                                <span>{apt.timeSlot || apt.time}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {/* Status badge */}
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest hidden sm:block ${apt.status === 'confirmed' ? 'bg-green-100 text-green-600' : apt.status === 'completed' ? 'bg-gray-100 text-gray-600' : 'bg-yellow-100 text-yellow-600'}`}>
                              {apt.status}
                            </span>

                            {/* ACCEPT for pending */}
                            {apt.status === 'pending' && (
                              <button
                                onClick={() => updateStatusMutation.mutate({ id: apt._id, status: 'confirmed' })}
                                disabled={updateStatusMutation.isPending}
                                className="px-3 py-1.5 bg-green-500 text-white rounded-xl text-xs font-black hover:bg-green-600 transition shadow-sm flex items-center gap-1"
                              >
                                <CheckCircle size={14} /> Accept
                              </button>
                            )}

                            {/* COMPLETE + PRESCRIBE for confirmed */}
                            {apt.status === 'confirmed' && (
                              <>
                                <button
                                  onClick={() => updateStatusMutation.mutate({ id: apt._id, status: 'completed' })}
                                  disabled={updateStatusMutation.isPending}
                                  className="px-3 py-1.5 bg-primary text-white rounded-xl text-xs font-black hover:bg-primary/90 transition shadow-sm flex items-center gap-1"
                                >
                                  <CheckCircle size={14} /> Complete
                                </button>
                                {!apt.prescriptionId && (
                                  <button
                                    onClick={() => setPrescribeApt(apt)}
                                    className="px-3 py-1.5 bg-primary/10 text-primary border border-primary/20 rounded-xl text-xs font-black hover:bg-primary/20 transition flex items-center gap-1"
                                  >
                                    <FileText size={14} /> Prescribe
                                  </button>
                                )}
                              </>
                            )}

                            {/* PRESCRIBE for completed without prescription */}
                            {apt.status === 'completed' && !apt.prescriptionId && (
                              <button
                                onClick={() => setPrescribeApt(apt)}
                                className="px-3 py-1.5 bg-primary/10 text-primary border border-primary/20 rounded-xl text-xs font-black hover:bg-primary/20 transition flex items-center gap-1"
                              >
                                <FileText size={14} /> Prescribe
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16 bg-gray-50/50 rounded-3xl border-2 border-dashed border-gray-200">
                      <div className="bg-white w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                        <Calendar size={40} className="text-gray-200" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900">No appointments today</h3>
                      <p className="text-gray-400 mt-2 text-sm uppercase font-black">Enjoy your free time!</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Patient Activity/Insights */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-indigo-900 rounded-3xl p-8 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-10">
                    <Stethoscope size={100} />
                  </div>
                  <h3 className="text-xl font-black mb-4 flex items-center gap-2">
                    <TrendingUp size={24} className="text-indigo-400" />
                    Quick Insight
                  </h3>
                  <p className="text-indigo-200 font-bold text-sm leading-relaxed mb-6">
                    {insightsData?.data?.data?.retentionRate ? (
                      <>Your patient retention rate is <span className="text-white">{insightsData.data.data.retentionRate}</span>. {insightsData.data.data.patientGrowth}</>
                    ) : (
                      "Your patient retention rate has increased by 15% this month. Great job!"
                    )}
                  </p>
                  <button
                    onClick={() => navigate('/doctor/reports')}
                    className="bg-white/10 hover:bg-white/20 transition px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
                  >
                    View Analytics <ChevronRight size={16} />
                  </button>
                </div>
                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                  <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">
                    <CheckCircle size={24} className="text-green-500" />
                    Pending Tasks
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl border border-gray-100">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                        <ArrowUpRight size={20} />
                      </div>
                      <p className="text-sm font-bold text-gray-600">
                        {pendingTasksData?.data?.data?.pendingPrescriptions || 0} pending prescriptions
                      </p>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl border border-gray-100">
                      <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                        <Activity size={20} />
                      </div>
                      <p className="text-sm font-bold text-gray-600">
                        {pendingTasksData?.data?.data?.pendingReports || 0} unreviewed reports
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar Cards */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
                <h3 className="font-black text-gray-900 mb-6 text-lg uppercase tracking-tight">Quick Actions</h3>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { label: 'Add Patient Record', icon: Users, route: '/doctor/add-record', color: 'hover:bg-blue-50 hover:text-blue-600 hover:border-blue-100' },
                    { label: 'Set Availability', icon: Clock, route: '/doctor/availability', color: 'hover:bg-purple-50 hover:text-purple-600 hover:border-purple-100' },
                    { label: 'Generate Monthly Report', icon: Activity, route: '/doctor/reports', color: 'hover:bg-green-50 hover:text-green-600 hover:border-green-100' },
                    { label: 'Emergency Support', icon: XCircle, route: '/doctor/chat', color: 'hover:bg-red-50 hover:text-red-600 hover:border-red-100 text-red-400' }
                  ].map((action, idx) => (
                    <button
                      key={idx}
                      onClick={() => navigate(action.route)}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border border-gray-100 font-bold text-gray-500 transition group ${action.color}`}
                    >
                      <div className="flex items-center gap-3">
                        <action.icon size={20} />
                        <span className="text-sm tracking-tight">{action.label}</span>
                      </div>
                      <ChevronRight size={18} className="opacity-0 group-hover:opacity-100 transition translate-x-1" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Notifications Card */}
              <div className="bg-gradient-to-br from-primary to-primary/80 rounded-3xl p-8 text-white shadow-xl shadow-primary/20 relative overflow-hidden">
                <div className="absolute -bottom-4 -right-4 bg-white/10 w-32 h-32 rounded-full blur-2xl"></div>
                <h3 className="text-xl font-black mb-4">Stay Connected</h3>
                <p className="text-primary-100 font-bold text-sm mb-6 opacity-80">
                  New message from Sarah J. regarding appointment reschedule.
                </p>
                <Link to="/doctor/chat" className="w-full py-3 bg-white text-primary rounded-2xl font-black text-sm hover:scale-105 active:scale-95 transition block text-center">
                  Open Inbox
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Inline Prescription Modal */}
      {prescribeApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setPrescribeApt(null)} />
          <div className="relative bg-white rounded-[32px] shadow-2xl w-full max-w-2xl p-8 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center"><FileText size={24} /></div>
                <div>
                  <h2 className="text-xl font-black text-gray-900">Issue Prescription</h2>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Patient: {prescribeApt.patientId?.name}</p>
                </div>
              </div>
              <button onClick={() => setPrescribeApt(null)} className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400"><X size={20} /></button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Diagnosis *</label>
                <input className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 focus:bg-white focus:border-primary outline-none font-bold text-gray-700" placeholder="e.g. Hypertension Stage 1" value={rxForm.diagnosis} onChange={(e) => setRxForm(f => ({ ...f, diagnosis: e.target.value }))} />
              </div>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Medications *</label>
                  <button onClick={() => setRxForm(f => ({ ...f, medications: [...f.medications, { ...EMPTY_MED }] }))} className="text-xs font-black text-primary flex items-center gap-1 hover:underline"><Plus size={14} /> Add</button>
                </div>
                <div className="space-y-3">
                  {rxForm.medications.map((med, idx) => (
                    <div key={idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 relative">
                      {rxForm.medications.length > 1 && (
                        <button onClick={() => setRxForm(f => ({ ...f, medications: f.medications.filter((_, i) => i !== idx) }))} className="absolute top-3 right-3 p-1 text-red-300 hover:text-red-500 transition"><Trash2 size={14} /></button>
                      )}
                      <div className="grid grid-cols-2 gap-3">
                        {[['name', 'Medicine Name', 'e.g. Paracetamol'], ['dosage', 'Dosage', 'e.g. 500mg'], ['frequency', 'Frequency', 'e.g. Twice daily'], ['duration', 'Duration', 'e.g. 7 days']].map(([field, label, ph]) => (
                          <div key={field}>
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 block">{label}</label>
                            <input className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white focus:border-primary outline-none font-bold text-gray-700 text-sm" placeholder={ph} value={med[field]} onChange={(e) => handleMedChange(idx, field, e.target.value)} />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Instructions *</label>
                <textarea rows={3} className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 focus:bg-white focus:border-primary outline-none font-bold text-gray-700 resize-none" placeholder="Special instructions for the patient..." value={rxForm.instructions} onChange={(e) => setRxForm(f => ({ ...f, instructions: e.target.value }))} />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Follow-Up Date (Optional)</label>
                <input type="date" className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 focus:bg-white focus:border-primary outline-none font-bold text-gray-700" value={rxForm.followUpDate} onChange={(e) => setRxForm(f => ({ ...f, followUpDate: e.target.value }))} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setPrescribeApt(null)} className="flex-1 py-4 rounded-2xl border-2 border-gray-100 text-gray-600 font-black hover:bg-gray-50 transition">Cancel</button>
              <button onClick={handleCreateRx} disabled={createRxMutation.isPending} className="flex-1 py-4 bg-primary text-white rounded-2xl font-black hover:bg-primary/90 transition shadow-xl shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2">
                {createRxMutation.isPending ? <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Creating...</> : <><CheckCircle size={18} /> Issue Prescription</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
