import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Users,
  Search,
  Mail,
  Phone,
  MoreVertical,
  ExternalLink,
  ClipboardList,
  UserCheck,
  Filter,
  MessageSquare
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { doctorService } from '../../services/doctorService';
import { messageService } from '../../services/messageService';

const DoctorPatients = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['doctorPatients', page],
    queryFn: () => doctorService.getDoctorPatients({ page, limit: 10 })
  });

  const response = data?.data || {};
  const patients = response.data || [];
  const { total = 0, pages = 1 } = response;

  const filteredPatients = patients.filter(patient =>
    patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenDetails = (patient) => {
    setSelectedPatient(patient);
    setIsModalOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-4 md:p-8 animate-in fade-in zoom-in-95 duration-500">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Patient Directory</h1>
              <p className="text-gray-500 mt-1">Manage and review medical history for all your past consultations.</p>
            </div>
            <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 text-primary rounded-xl font-bold text-sm">
                <UserCheck size={16} />
                <span>{patients.length} Total Patients</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 bg-gray-50/30 flex flex-col sm:flex-row gap-4 border-b border-gray-100">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search by name, email or ID..."
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary transition outline-none font-medium"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <button className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-2xl text-gray-600 font-bold hover:bg-gray-50 transition shadow-sm">
                <Filter size={18} />
                Filters
              </button>
            </div>

            <div className="overflow-x-auto">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                  <p className="text-gray-500 font-bold tracking-tight">Accessing Database...</p>
                </div>
              ) : filteredPatients.length > 0 ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] border-b border-gray-100">
                      <th className="px-8 py-5">Patient Information</th>
                      <th className="px-6 py-5">Contact Access</th>
                      <th className="px-6 py-5">Last Visit</th>
                      <th className="px-6 py-5">Status</th>
                      <th className="px-8 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredPatients.map((patient) => (
                      <tr key={patient._id} className="hover:bg-primary/5 transition group">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-gray-100 border-2 border-white shadow-sm overflow-hidden flex-shrink-0">
                              {patient.avatar ? (
                                <img src={patient.avatar} alt={patient.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-blue-100 text-blue-600 font-black">
                                  {patient.name?.charAt(0)}
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-extrabold text-gray-900 group-hover:text-primary transition">{patient.name}</p>
                              <p className="text-[10px] text-gray-400 font-black uppercase tracking-tight mt-0.5">ID: {patient._id?.slice(-8)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm text-gray-500 font-bold">
                              <Mail size={14} className="text-gray-300" />
                              {patient.email}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-500 font-bold">
                              <Phone size={14} className="text-gray-300" />
                              {patient.phone || '+1 (555) 000-0000'}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="text-sm font-bold text-gray-700">
                            Aug 12, 2023
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-black uppercase tracking-widest">
                            Regular
                          </span>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={async () => {
                                try {
                                  const res = await messageService.getOrCreateConversation(patient._id);
                                  navigate('/doctor/chat', { state: { conversationId: res.data.data._id } });
                                } catch (error) {
                                  toast.error('Failed to start chat');
                                }
                              }}
                              className="p-2.5 text-primary hover:bg-primary/5 rounded-xl transition shadow-sm border border-primary/10"
                              title="Send Message"
                            >
                              <MessageSquare size={18} />
                            </button>
                            <button
                              onClick={() => handleOpenDetails(patient)}
                              className="p-2.5 text-gray-400 hover:text-primary hover:bg-white rounded-xl transition shadow-sm border border-transparent hover:border-primary/20"
                              title="View Details"
                            >
                              <ClipboardList size={18} />
                            </button>
                            <button
                              onClick={() => navigate(`/doctor/patients/${patient._id}/history`)}
                              className="p-2.5 text-gray-400 hover:text-primary hover:bg-white rounded-xl transition shadow-sm border border-transparent hover:border-primary/20"
                              title="Medical History"
                            >
                              <ExternalLink size={18} />
                            </button>
                            <button className="p-2.5 text-gray-300 hover:text-gray-500 transition">
                              <MoreVertical size={18} />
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
                    <Users size={40} className="text-gray-200" />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900 tracking-tight">No patients found</h3>
                  <p className="text-gray-500 mt-2 font-bold uppercase text-xs tracking-widest">Try adjusting your search filters</p>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-50 bg-gray-50/20 flex items-center justify-between">
              <p className="text-sm font-bold text-gray-400">
                Showing <span className="text-gray-900">{filteredPatients.length}</span> of <span className="text-gray-900">{total}</span> patients
              </p>
              <div className="flex items-center gap-4">
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">
                  Page {page} of {pages}
                </p>
                <div className="flex gap-2">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                    className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-black text-gray-600 hover:bg-white transition disabled:text-gray-300 disabled:hover:bg-transparent shadow-sm"
                  >
                    Previous
                  </button>
                  <button
                    disabled={page === pages}
                    onClick={() => setPage(p => p + 1)}
                    className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-black text-gray-600 hover:bg-white transition disabled:text-gray-300 disabled:hover:bg-transparent shadow-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Patient Details Modal */}
          {isModalOpen && selectedPatient && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-300">
              <div className="bg-white w-full max-w-lg rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                <div className="relative h-32 bg-primary">
                  <div className="absolute -bottom-12 left-8">
                    <div className="w-24 h-24 rounded-3xl bg-white p-1.5 shadow-xl">
                      <div className="w-full h-full rounded-2xl overflow-hidden bg-gray-100 flex items-center justify-center">
                        {selectedPatient.avatar ? (
                          <img src={selectedPatient.avatar} alt={selectedPatient.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-3xl font-black text-primary">{selectedPatient.name?.charAt(0)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="absolute top-6 right-6 p-2 bg-white/20 hover:bg-white/30 text-white rounded-full transition backdrop-blur-md"
                  >
                    <Users size={18} />
                  </button>
                </div>

                <div className="px-8 pt-16 pb-8">
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight">{selectedPatient.name}</h2>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mt-1">Patient Profile System</p>

                  <div className="grid grid-cols-2 gap-6 mt-8">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-primary uppercase tracking-widest">Email Address</p>
                      <p className="text-sm font-bold text-gray-700">{selectedPatient.email}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-primary uppercase tracking-widest">Phone Number</p>
                      <p className="text-sm font-bold text-gray-700">{selectedPatient.phone || 'N/A'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-primary uppercase tracking-widest">Date Joined</p>
                      <p className="text-sm font-bold text-gray-700">Aug 2023</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-primary uppercase tracking-widest">Last Activity</p>
                      <p className="text-sm font-bold text-gray-700">Today, 10:45 AM</p>
                    </div>
                  </div>

                  <div className="mt-10 flex gap-3">
                    <button
                      onClick={() => {
                        setIsModalOpen(false);
                        navigate(`/doctor/patients/${selectedPatient._id}/history`);
                      }}
                      className="flex-1 py-4 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-primary/90 transition shadow-lg shadow-primary/20"
                    >
                      View Medical Records
                    </button>
                    <button
                      onClick={() => setIsModalOpen(false)}
                      className="px-6 py-4 bg-gray-50 text-gray-500 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-gray-100 transition"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default DoctorPatients;
