import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  Award,
  DollarSign,
  Save,
  Camera,
  CheckCircle,
  FileText
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { doctorService } from '../../services/doctorService';
import { useAuthStore } from '../../store/authStore';

const DoctorProfile = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const avatarInputRef = useRef(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [formData, setFormData] = useState({
    specialization: '',
    yearsOfExperience: '',
    consultationFee: '',
    bio: '',
    qualifications: '',
  });

  const { data: profileData, isLoading } = useQuery({
    queryKey: ['doctorProfileSelf'],
    queryFn: () => doctorService.getDoctorProfile()
  });

  useEffect(() => {
    if (profileData?.data?.data) {
      const profile = profileData.data.data;
      setFormData({
        specialization: profile.specialization || '',
        yearsOfExperience: profile.yearsOfExperience || '',
        consultationFee: profile.consultationFee || '',
        bio: profile.biodata || '',
        qualifications: profile.qualifications?.join(', ') || '',
      });
    }
  }, [profileData]);

  const updateMutation = useMutation({
    mutationFn: (data) => doctorService.updateDoctorProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['doctorProfileSelf']);
      toast.success('Professional profile updated successfully!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  });

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = ev.target.result;
      setAvatarPreview(base64);
      setAvatarUploading(true);
      try {
        await doctorService.uploadAvatar(base64);
        toast.success('Profile photo updated!');
      } catch {
        toast.error('Failed to upload photo');
        setAvatarPreview(null);
      } finally {
        setAvatarUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate({
      ...formData,
      qualifications: formData.qualifications.split(',').map(q => q.trim()).filter(q => q),
    });
  };

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-4 md:p-8 animate-in fade-in zoom-in-95 duration-500">
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Professional Profile</h1>
            <p className="text-gray-500 mt-1">Manage your medical credentials and public profile information.</p>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <div className="xl:col-span-2 space-y-8">
              {/* Profile Card */}
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-3xl bg-gray-100 border-4 border-white shadow-xl overflow-hidden">
                      {(avatarPreview || user?.avatar) ? (
                        <img src={avatarPreview || user.avatar} alt={user?.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                          <User size={48} />
                        </div>
                      )}
                      {avatarUploading && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        </div>
                      )}
                    </div>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarChange}
                    />
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      title="Change profile photo"
                      className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-lg hover:scale-110 transition group-hover:rotate-12"
                    >
                      <Camera size={18} />
                    </button>
                  </div>
                  <div className="text-center md:text-left">
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">
                      Dr. {user?.name?.replace(/^Dr\.\s*/i, '') || user?.name}
                    </h2>
                    <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-2">
                      <span className="flex items-center gap-1.5 text-xs font-black text-gray-400 uppercase tracking-widest"><Mail size={14} /> {user?.email}</span>
                      <span className="flex items-center gap-1.5 text-xs font-black text-gray-400 uppercase tracking-widest"><MapPin size={14} /> {user?.location || 'New York, USA'}</span>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <span className="px-3 py-1 bg-green-50 text-green-600 rounded-lg text-[10px] font-black uppercase tracking-tighter flex items-center gap-1">
                        <CheckCircle size={12} /> Verified Specialist
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Specialization</label>
                    <div className="relative">
                      <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <select
                        className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none font-bold text-gray-700 transition appearance-none"
                        value={formData.specialization}
                        onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                      >
                        <option value="">Select Specialty</option>
                        {['General Practice', 'Cardiology', 'Dermatology', 'Orthopedics', 'Neurology', 'Psychiatry', 'Pediatrics', 'Gynecology', 'Dentistry', 'Ophthalmology'].map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Consultation Fee ($)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        type="number"
                        className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none font-bold text-gray-700 transition"
                        placeholder="e.g. 150"
                        value={formData.consultationFee}
                        onChange={(e) => setFormData({ ...formData, consultationFee: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bio Section */}
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2 uppercase tracking-tight">
                  <FileText className="text-primary" size={20} />
                  Professional Biography
                </h3>
                <textarea
                  rows="6"
                  className="w-full p-6 rounded-3xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none font-medium text-gray-700 transition resize-none leading-relaxed"
                  placeholder="Share your experience, approach to care, and medical philosophy..."
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                ></textarea>
              </div>

              {/* Qualifications */}
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2 uppercase tracking-tight">
                  <GraduationCap className="text-primary" size={24} />
                  Qualifications & Education
                </h3>
                <input
                  type="text"
                  className="w-full p-4 px-6 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none font-bold text-gray-700 transition"
                  placeholder="e.g. MBBS, MD - Cardiology, FACS (Separate by commas)"
                  value={formData.qualifications}
                  onChange={(e) => setFormData({ ...formData, qualifications: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-6">
              {/* Experience Card */}
              <div className="bg-primary rounded-3xl p-8 text-white relative overflow-hidden shadow-xl shadow-primary/20">
                <div className="absolute -top-6 -right-6 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                  <Award size={24} className="text-primary-100" />
                  Experience
                </h3>
                <div className="flex items-end gap-2 mb-8">
                  <input
                    type="number"
                    className="w-24 bg-white/10 border border-white/20 rounded-xl p-3 text-3xl font-black text-white focus:bg-white/20 outline-none transition"
                    value={formData.yearsOfExperience}
                    onChange={(e) => setFormData({ ...formData, yearsOfExperience: e.target.value })}
                  />
                  <span className="text-lg font-bold opacity-80 pb-2">Years</span>
                </div>
                <p className="text-xs font-bold text-primary-100 opacity-70 leading-relaxed">
                  Total years of active practice including residency and specialized fellowships.
                </p>
              </div>

              {/* Status Indicator */}
              <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2 tracking-tight uppercase">Dashboard Info</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-gray-50 p-3 rounded-2xl">
                    <span className="text-xs font-black text-gray-400 uppercase">Profile Strength</span>
                    <span className="font-black text-primary">85%</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-primary h-full w-[85%]"></div>
                  </div>
                </div>
              </div>

              {/* Save Button Sidebar (Mobile) or Helper */}
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="w-full py-4 bg-primary text-white rounded-2xl font-black hover:bg-primary/90 transition shadow-xl shadow-primary/30 flex items-center justify-center gap-2 group disabled:opacity-50"
              >
                <Save size={20} className="group-hover:scale-110 transition shrink-0" />
                {updateMutation.isPending ? 'Updating Profile...' : 'Save All Changes'}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default DoctorProfile;
