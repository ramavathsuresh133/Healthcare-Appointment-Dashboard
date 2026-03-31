import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Search,
  Filter,
  Star,
  MapPin,
  CheckCircle,
  ChevronRight,
  TrendingUp,
  User,
  ShieldCheck,
  Stethoscope,
  MessageSquare
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { doctorService } from '../../services/doctorService';
import { messageService } from '../../services/messageService';

const PatientDoctors = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [specialty, setSpecialty] = useState('All');

  const { data, isLoading } = useQuery({
    queryKey: ['doctors', specialty],
    queryFn: () => doctorService.getAllDoctors({
      specialization: specialty === 'All' ? undefined : specialty
    })
  });

  const doctors = data?.data?.data || [];

  const filteredDoctors = doctors.filter(doc =>
    doc.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.specialization?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const specialties = [
    'All', 'Cardiology', 'Dermatology', 'Neurology',
    'Pediatrics', 'Psychiatry', 'General Practice'
  ];

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-4 md:p-8 animate-in fade-in duration-500">
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Find Your Specialist</h1>
            <p className="text-gray-500 mt-1">Browse and book appointments with top-rated medical professionals</p>
          </div>

          {/* Search and Filter */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search doctors by name, specialty or clinic..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary transition outline-none text-gray-700"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-hide">
                {specialties.map((spec) => (
                  <button
                    key={spec}
                    onClick={() => setSpecialty(spec)}
                    className={`px-6 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition ${specialty === spec
                      ? 'bg-primary text-white shadow-lg shadow-primary/20'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                  >
                    {spec}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white rounded-3xl h-80 animate-pulse border border-gray-100"></div>
              ))}
            </div>
          ) : filteredDoctors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredDoctors.map((doctor) => (
                <div
                  key={doctor._id}
                  className="group bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition duration-500 hover:-translate-y-1 relative"
                >
                  <div className="absolute top-4 left-4 z-10 flex gap-2">
                    <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-gray-900 border border-gray-100 flex items-center gap-1 shadow-sm">
                      <Star size={12} className="text-yellow-500 fill-yellow-500" />
                      {doctor.averageRating || '4.8'}
                    </span>
                    {doctor.isVerified && (
                      <span className="bg-blue-500 text-white p-1 rounded-full shadow-lg border-2 border-white">
                        <ShieldCheck size={12} />
                      </span>
                    )}
                  </div>

                  <div className="h-40 bg-gradient-to-br from-primary/10 to-primary/5 relative">
                    <div className="absolute -bottom-12 left-6">
                      <div className="w-24 h-24 bg-white rounded-2xl p-1 shadow-xl group-hover:scale-105 transition duration-500">
                        <div className="w-full h-full bg-gray-100 rounded-xl overflow-hidden">
                          {doctor.avatar ? (
                            <img src={doctor.avatar} alt={doctor.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                              <User size={40} />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 pt-16">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition line-clamp-1">Dr. {doctor.name?.replace(/^Dr\.\s*/i, '') || doctor.name}</h3>
                        <p className="text-primary font-bold text-sm tracking-wide uppercase">{doctor.doctorProfile?.specialization}</p>
                      </div>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-2 text-gray-500">
                        <Stethoscope size={16} className="text-gray-400" />
                        <span className="text-sm font-medium">{doctor.doctorProfile?.yearsOfExperience || 0}+ Years Experience</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-500">
                        <MapPin size={16} className="text-gray-400" />
                        <span className="text-sm font-medium">New York, USA</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-sm font-extrabold text-green-600">Available Today</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">Consultation Fee</p>
                        <p className="text-xl font-black text-gray-900">${doctor.doctorProfile?.consultationFee || 0}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={async () => {
                            try {
                              const res = await messageService.getOrCreateConversation(doctor._id);
                              queryClient.invalidateQueries(['conversations']);
                              navigate('/patient/chat', { state: { conversationId: res.data.data._id } });
                            } catch (error) {
                              toast.error('Failed to start chat');
                            }
                          }}
                          className="p-3.5 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition"
                        >
                          <MessageSquare size={20} />
                        </button>
                        <Link
                          to={`/patient/book/${doctor._id}`}
                          className="bg-primary text-white px-6 py-3 rounded-2xl font-bold hover:bg-primary/90 transition shadow-lg shadow-primary/20 hover:scale-105"
                        >
                          Book Now
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-24 bg-white rounded-3xl border border-gray-100">
              <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search size={40} className="text-gray-300" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">No doctors found</h3>
              <p className="text-gray-500 mt-2">Try adjusting your search terms or filters</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default PatientDoctors;
