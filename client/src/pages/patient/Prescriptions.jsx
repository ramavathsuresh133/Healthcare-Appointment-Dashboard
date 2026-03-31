import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ClipboardList,
  Download,
  Eye,
  Search,
  User,
  Calendar,
  FileText,
  AlertCircle,
  Pill,
  X
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { prescriptionService } from '../../services/prescriptionService';

const PatientPrescriptions = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showView, setShowView] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['patientPrescriptions'],
    queryFn: () => prescriptionService.getMyPrescriptions()
  });

  const prescriptions = data?.data?.data || [];

  const filteredPrescriptions = prescriptions.filter(pre =>
    pre.doctorId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pre.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDownload = async (pre) => {
    try {
      const res = await prescriptionService.downloadPDF(pre._id);
      const blob = new Blob([res.data], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prescription_RX-${pre._id.slice(-6).toUpperCase()}.html`;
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
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Prescriptions</h1>
            <p className="text-gray-500 mt-1">Access and download your digital prescriptions and medical advice</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
            <div className="p-6 border-b border-gray-100 bg-gray-50/30">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search by doctor or diagnosis..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary transition outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                  <p className="text-gray-500 font-medium">Loading prescriptions...</p>
                </div>
              ) : filteredPrescriptions.length > 0 ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white text-gray-400 text-xs font-black uppercase tracking-widest border-b border-gray-50">
                      <th className="px-6 py-4">Prescription</th>
                      <th className="px-6 py-4">Doctor</th>
                      <th className="px-6 py-4">Diagnosis</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 font-medium">
                    {filteredPrescriptions.map((pre) => (
                      <tr key={pre._id} className="hover:bg-primary/5 transition group">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-50 text-blue-500 rounded-lg group-hover:bg-white transition shadow-sm">
                              <FileText size={20} />
                            </div>
                            <span className="text-gray-900 font-bold">RX-{pre._id.substring(0, 6).toUpperCase()}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gray-100 overflow-hidden border border-gray-200">
                              {pre.doctorId?.avatar ? (
                                <img src={pre.doctorId.avatar} alt={pre.doctorId.name} className="w-full h-full object-cover" />
                              ) : (
                                <User size={16} className="text-gray-400 m-auto mt-1" />
                              )}
                            </div>
                            <div>
                              <p className="text-gray-900 font-bold">Dr. {pre.doctorId?.name}</p>
                              <p className="text-xs text-gray-400">{pre.doctorId?.specialization}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm">{pre.diagnosis}</span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2 text-gray-500 text-sm">
                            <Calendar size={14} />
                            {new Date(pre.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-6 py-5 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => setShowView(pre)}
                              className="p-2 text-gray-400 hover:text-primary hover:bg-white rounded-xl transition shadow-sm border border-transparent hover:border-gray-100">
                              <Eye size={18} />
                            </button>
                            <button
                              onClick={() => handleDownload(pre)}
                              className="p-2 text-gray-400 hover:text-blue-500 hover:bg-white rounded-xl transition shadow-sm border border-transparent hover:border-gray-100">
                              <Download size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-24 bg-gray-50/50">
                  <div className="bg-white w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm border border-gray-100">
                    <ClipboardList size={40} className="text-gray-200" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">No prescriptions found</h3>
                  <p className="text-gray-500 mt-2">Your digital prescriptions will appear here after consultation</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-orange-50 p-6 rounded-3xl border border-orange-100 flex gap-4">
              <div className="bg-orange-500 text-white p-3 rounded-2xl shadow-lg h-fit">
                <Pill size={24} />
              </div>
              <div>
                <h4 className="text-lg font-black text-orange-900 mb-2">Medication Safety</h4>
                <p className="text-sm text-orange-700 font-bold opacity-80 leading-relaxed">
                  Always follow the dosage instructions provided by your doctor. If you experience any side effects, contact your healthcare provider immediately.
                </p>
              </div>
            </div>
            <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 flex gap-4">
              <div className="bg-blue-500 text-white p-3 rounded-2xl shadow-lg h-fit">
                <AlertCircle size={24} />
              </div>
              <div>
                <h4 className="text-lg font-black text-blue-900 mb-2">Digital Recrods</h4>
                <p className="text-sm text-blue-700 font-bold opacity-80 leading-relaxed">
                  Your digital prescriptions are legally valid and can be used at any authorized pharmacy. Keep them handy for your next follow-up visit.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* View Prescription Modal */}
      {showView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowView(null)} />
          <div className="relative bg-white rounded-[32px] shadow-2xl w-full max-w-lg p-8 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-gray-900">Prescription #{showView._id?.slice(-6).toUpperCase()}</h2>
              <button onClick={() => setShowView(null)} className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-blue-50 rounded-2xl">
                <span className="text-xs font-black text-blue-400 uppercase tracking-widest">Diagnosis</span>
                <span className="font-black text-blue-900">{showView.diagnosis}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Doctor</span>
                <span className="font-black text-gray-900">Dr. {showView.doctorId?.name}</span>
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

export default PatientPrescriptions;

