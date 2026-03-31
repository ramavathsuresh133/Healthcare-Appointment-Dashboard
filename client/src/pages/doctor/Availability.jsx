import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Clock,
  Save,
  RefreshCcw,
  CheckCircle,
  AlertCircle,
  Calendar,
  Zap
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { doctorService } from '../../services/doctorService';

const DoctorAvailability = () => {
  const queryClient = useQueryClient();
  const [availability, setAvailability] = useState([]);

  const { data: profileData, isLoading } = useQuery({
    queryKey: ['doctorProfile'],
    queryFn: () => doctorService.getDoctorProfile()
  });

  useEffect(() => {
    const existingSlots = profileData?.data?.data?.availableSlots
      || profileData?.data?.data?.doctorProfile?.availableSlots
      || [];
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    const initialAvailability = days.map(day => {
      const existing = existingSlots.find(s => s.day === day);
      return existing || { day, startTime: '09:00', endTime: '17:00', isAvailable: false };
    });

    setAvailability(initialAvailability);
  }, [profileData]);

  const saveMutation = useMutation({
    mutationFn: (data) => doctorService.updateSlots(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['doctorProfile']);
      toast.success('Availability schedule saved successfully!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to save schedule');
    }
  });

  const handleToggle = (index) => {
    const newAvail = [...availability];
    newAvail[index].isAvailable = !newAvail[index].isAvailable;
    setAvailability(newAvail);
  };

  const handleTimeChange = (index, field, value) => {
    const newAvail = [...availability];
    newAvail[index][field] = value;
    setAvailability(newAvail);
  };

  const currentDoctorId = profileData?.data?.data?._id;

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-4 md:p-8 animate-in slide-in-from-right-4 duration-500">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Availability Schedule</h1>
              <p className="text-gray-500 mt-1">Configure your weekly working hours and consultation availability.</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => queryClient.invalidateQueries(['doctorProfile'])}
                className="p-3 bg-white border border-gray-200 rounded-2xl text-gray-500 hover:text-primary transition shadow-sm"
              >
                <RefreshCcw size={20} />
              </button>
              <button
                onClick={() => saveMutation.mutate(availability)}
                disabled={saveMutation.isPending}
                className="px-8 py-3 bg-primary text-white rounded-2xl font-black hover:bg-primary/90 transition shadow-xl shadow-primary/20 flex items-center gap-2 group disabled:opacity-50"
              >
                <Save size={20} className="group-hover:scale-110 transition" />
                {saveMutation.isPending ? 'Saving...' : 'Save Schedule'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <div className="xl:col-span-2">
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 bg-white sticky top-0 z-10">
                  <div className="flex items-center justify-between text-xs font-black text-gray-400 uppercase tracking-[0.2em]">
                    <span className="w-1/3">Day of Week</span>
                    <span className="w-1/3 text-center">Working Hours</span>
                    <span className="w-1/3 text-right">Status</span>
                  </div>
                </div>

                <div className="divide-y divide-gray-50">
                  {isLoading ? (
                    [1, 2, 3, 4, 5, 6, 7].map(i => <div key={i} className="h-20 bg-gray-50/50 animate-pulse"></div>)
                  ) : availability.map((slot, idx) => (
                    <div
                      key={slot.day}
                      className={`p-6 flex flex-col sm:flex-row items-center justify-between transition group ${slot.isAvailable ? 'bg-white' : 'bg-gray-50/30 grayscale-[0.5] opacity-60'
                        }`}
                    >
                      <div className="w-full sm:w-1/3 flex items-center gap-4 mb-4 sm:mb-0">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${slot.isAvailable ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-400'
                          }`}>
                          <Calendar size={20} />
                        </div>
                        <span className="font-black text-gray-900 text-lg tracking-tight">{slot.day}</span>
                      </div>

                      <div className="w-full sm:w-1/3 flex items-center justify-center gap-3 mb-4 sm:mb-0">
                        <input
                          type="time"
                          value={slot.startTime}
                          disabled={!slot.isAvailable}
                          onChange={(e) => handleTimeChange(idx, 'startTime', e.target.value)}
                          className="p-2 px-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 outline-none font-bold text-gray-700 disabled:bg-gray-50 transition"
                        />
                        <span className="text-gray-300 font-bold">—</span>
                        <input
                          type="time"
                          value={slot.endTime}
                          disabled={!slot.isAvailable}
                          onChange={(e) => handleTimeChange(idx, 'endTime', e.target.value)}
                          className="p-2 px-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 outline-none font-bold text-gray-700 disabled:bg-gray-50 transition"
                        />
                      </div>

                      <div className="w-full sm:w-1/3 flex items-center justify-end gap-3">
                        <span className={`text-xs font-black uppercase tracking-widest ${slot.isAvailable ? 'text-green-600' : 'text-gray-400'
                          }`}>
                          {slot.isAvailable ? 'Accepting' : 'Closed'}
                        </span>
                        <button
                          onClick={() => handleToggle(idx)}
                          className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${slot.isAvailable ? 'bg-primary' : 'bg-gray-200'
                            }`}
                        >
                          <div className={`w-6 h-6 bg-white rounded-full transition-transform duration-300 ${slot.isAvailable ? 'translate-x-6' : 'translate-x-0'
                            }`}></div>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {/* Pro Tips */}
              <div className="bg-gray-900 rounded-3xl p-8 text-white relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl"></div>
                <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                  <Zap size={24} className="text-primary fill-primary" />
                  Pro Tips
                </h3>
                <ul className="space-y-4">
                  <li className="flex gap-3 text-sm font-bold opacity-80">
                    <CheckCircle size={18} className="text-primary shrink-0" />
                    Consistency helps patients find you more easily.
                  </li>
                  <li className="flex gap-3 text-sm font-bold opacity-80">
                    <CheckCircle size={18} className="text-primary shrink-0" />
                    Set breaks by creating multiple slots (coming soon).
                  </li>
                  <li className="flex gap-3 text-sm font-bold opacity-80">
                    <CheckCircle size={18} className="text-primary shrink-0" />
                    Remember to account for travel time between clinics.
                  </li>
                </ul>
              </div>

              {/* Status Summary */}
              <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">
                  <AlertCircle size={24} className="text-blue-500" />
                  Quick Summary
                </h3>
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Active Days</p>
                    <p className="text-2xl font-black text-gray-900">
                      {availability.filter(s => s.isAvailable).length} <span className="text-sm font-bold text-gray-400">/ 7 Days</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Consultation Mode</p>
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-black uppercase tracking-tighter">
                      Hybrid (Online & Clinic)
                    </span>
                  </div>
                </div>
              </div>

              {/* Helper */}
              <div className="p-8 bg-primary/5 rounded-3xl border border-primary/10 border-dashed">
                <p className="text-sm font-bold text-gray-600 italic leading-relaxed text-center">
                  "Your schedule is synchronized in real-time. Patients will see the updated slots immediately after you save."
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DoctorAvailability;
