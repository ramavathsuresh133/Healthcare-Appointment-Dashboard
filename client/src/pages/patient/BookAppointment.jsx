import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  ChevronLeft,
  CheckCircle,
  MapPin,
  Stethoscope,
  Info,
  DollarSign,
  ShieldCheck
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { doctorService } from '../../services/doctorService';
import { appointmentService } from '../../services/appointmentService';

const BookAppointment = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');

  const { data: doctorData, isLoading: doctorLoading } = useQuery({
    queryKey: ['doctor', doctorId],
    queryFn: () => doctorService.getDoctorById(doctorId)
  });

  const { data: slotsData, isLoading: slotsLoading } = useQuery({
    queryKey: ['slots', doctorId, selectedDate],
    queryFn: () => appointmentService.getAvailableSlots(doctorId, selectedDate),
    enabled: !!doctorId && !!selectedDate
  });

  const bookMutation = useMutation({
    mutationFn: (bookingData) => appointmentService.bookAppointment(bookingData),
    onSuccess: () => {
      toast.success('Appointment booked successfully!');
      navigate('/patient/appointments');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to book appointment');
    }
  });

  const doctor = doctorData?.data?.data;
  const availableSlots = slotsData?.data?.data || [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
    '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM',
    '03:00 PM', '03:30 PM', '04:00 PM'
  ]; // Fallback for demo

  const handleBooking = () => {
    if (!selectedSlot) {
      toast.error('Please select a time slot');
      return;
    }

    if (!reason.trim()) {
      toast.error('Please provide a reason for the visit');
      return;
    }

    bookMutation.mutate({
      doctorId: doctor._id,
      date: selectedDate,
      timeSlot: selectedSlot,
      reason: reason,
      consultationType: 'in-person' // Default
    });
  };

  if (doctorLoading) {
    return (
      <div className="flex h-screen bg-gray-50">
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
        <main className="p-4 md:p-8 animate-in slide-in-from-bottom-4 duration-500">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-500 hover:text-primary mb-6 font-bold transition group"
          >
            <ChevronLeft size={20} className="group-hover:-translate-x-1 transition" />
            Back to Doctors
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Doctor Info */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden sticky top-8">
                <div className="h-32 bg-primary"></div>
                <div className="px-6 pb-8">
                  <div className="relative -mt-12 mb-4">
                    <div className="w-24 h-24 bg-white rounded-3xl p-1 shadow-xl">
                      <div className="w-full h-full bg-gray-100 rounded-2xl overflow-hidden">
                        {doctor?.avatar ? (
                          <img src={doctor.avatar} alt={doctor.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                            <User size={40} />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <h2 className="text-2xl font-black text-gray-900">Dr. {doctor?.name}</h2>
                  <p className="text-primary font-bold uppercase tracking-wider text-sm mb-4">{doctor?.doctorProfile?.specialization}</p>

                  <div className="space-y-4 pt-6 border-t border-gray-50">
                    <div className="flex items-center gap-3 text-gray-600">
                      <div className="p-2 bg-gray-50 rounded-lg text-primary">
                        <Stethoscope size={18} />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">Experience</p>
                        <p className="font-bold text-gray-900">{doctor?.doctorProfile?.yearsOfExperience} Years</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-gray-600">
                      <div className="p-2 bg-gray-50 rounded-lg text-primary">
                        <MapPin size={18} />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">Location</p>
                        <p className="font-bold text-gray-900">Medical Center East, NY</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-gray-600">
                      <div className="p-2 bg-gray-50 rounded-lg text-primary">
                        <DollarSign size={18} />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">Consultation Fee</p>
                        <p className="font-bold text-gray-900">${doctor?.doctorProfile?.consultationFee}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 bg-blue-50 p-4 rounded-2xl border border-blue-100 flex gap-3">
                    <Info size={20} className="text-blue-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-blue-700 font-medium">
                      Booking an appointment is free of charge. You will pay the consultation fee at the clinic.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Booking Form */}
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                <h3 className="text-2xl font-black text-gray-900 mb-8 flex items-center gap-2">
                  <CalendarIcon className="text-primary" size={28} />
                  Select Date & Time
                </h3>

                <div className="mb-8">
                  <p className="text-lg font-bold text-gray-900 mb-4">Choose Date</p>
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full md:w-64 p-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition text-gray-700 font-bold"
                  />
                </div>

                <div className="mb-10">
                  <p className="text-lg font-bold text-gray-900 mb-4">Available Time Slots</p>
                  {slotsLoading ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                        <div key={i} className="h-12 bg-gray-50 animate-pulse rounded-xl"></div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
                      {availableSlots.map((slot) => (
                        <button
                          key={slot}
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-3 px-4 rounded-xl font-bold transition flex items-center justify-center gap-2 ${selectedSlot === slot
                            ? 'bg-primary text-white shadow-lg shadow-primary/20 border-primary'
                            : 'bg-white border border-gray-100 text-gray-600 hover:border-primary/40 hover:bg-primary/5'
                            }`}
                        >
                          {selectedSlot === slot && <CheckCircle size={14} />}
                          {slot}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mb-10">
                  <p className="text-lg font-bold text-gray-900 mb-4">Reason for Visit</p>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Briefly describe your health concern..."
                    className="w-full p-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition text-gray-700 font-medium min-h-[120px]"
                  />
                </div>

                <div className="pt-8 border-t border-gray-50 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="text-center sm:text-left">
                    <p className="text-gray-400 font-bold uppercase text-xs">Total Amount</p>
                    <p className="text-3xl font-black text-gray-900">${doctor?.doctorProfile?.consultationFee}</p>
                  </div>
                  <button
                    onClick={handleBooking}
                    disabled={bookMutation.isPending}
                    className="w-full sm:w-auto bg-primary text-white px-12 py-4 rounded-2xl font-black hover:bg-primary/90 transition shadow-xl shadow-primary/30 disabled:opacity-50 hover:scale-105 active:scale-95"
                  >
                    {bookMutation.isPending ? 'Processing...' : 'Confirm Appointment'}
                  </button>
                </div>
              </div>

              {/* Patient Guidelines */}
              <div className="bg-gray-900 rounded-3xl p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <Stethoscope size={120} />
                </div>
                <h4 className="text-xl font-black mb-4 flex items-center gap-2">
                  <ShieldCheck size={24} className="text-primary" />
                  Appointment Guidelines
                </h4>
                <ul className="space-y-3 opacity-80 text-sm font-bold">
                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    Please arrive 15 minutes before your scheduled time.
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    Bring your medical records and current medications list.
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    Cancellations must be made at least 24 hours in advance.
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    Masks are required within the hospital premises.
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

export default BookAppointment;
