import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Camera,
  Save,
  Lock,
  Globe,
  ShieldCheck,
  CreditCard,
  Plus,
  X,
  DollarSign,
  CheckCircle,
    Wallet,
    Minus
  } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { userService } from '../../services/userService';
import { useAuthStore } from '../../store/authStore';

const QUICK_AMOUNTS = [10, 25, 50, 100, 200, 500];

const PatientProfile = () => {
  const { user, updateUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [fundAmount, setFundAmount] = useState('');
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    dob: '',
    gender: ''
  });
  const [healthData, setHealthData] = useState({
    weight: 72,
    height: 178
  });

  const { data: profileData, isLoading } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => userService.getProfile()
  });

  const { data: walletData, refetch: refetchWallet } = useQuery({
    queryKey: ['walletBalance'],
    queryFn: () => userService.getWalletBalance(),
    enabled: !!user,
  });

  const walletBalance = walletData?.data?.data?.walletBalance ?? profileData?.data?.data?.walletBalance ?? 0;

  useEffect(() => {
    if (profileData?.data?.data) {
      const profile = profileData.data.data;
      setFormData({
        name: profile.name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        location: profile.location || '',
        dob: profile.dob ? new Date(profile.dob).toISOString().split('T')[0] : '',
        gender: profile.gender || ''
      });
      if (profile.patientProfile) {
        setHealthData({
          weight: parseInt(profile.patientProfile.weight) || 72,
          height: parseInt(profile.patientProfile.height) || 178
        });
      }
    }
  }, [profileData]);

  const updateProfileMutation = useMutation({
    mutationFn: (data) => userService.updateProfile(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['userProfile']);
      updateUser(res.data.data);
      toast.success('Profile updated successfully!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  });

  const updateHealthMutation = useMutation({
    mutationFn: (data) => userService.updatePatientProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['userProfile']);
      toast.success('Health data updated!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update health data');
    }
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data) => userService.changePassword(data),
    onSuccess: (res) => {
      toast.success(res.data.message || 'Password updated successfully!');
      setShowChangePassword(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Password update failed');
    }
  });

  const addFundsMutation = useMutation({
    mutationFn: (amount) => userService.addWalletFunds(amount),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['walletBalance']);
      queryClient.invalidateQueries(['userProfile']);
      const newBalance = res.data.data?.walletBalance;
      if (res.data.data?.user) updateUser(res.data.data.user);
      toast.success(res.data.message || 'Funds added successfully!');
      setShowAddFunds(false);
      setFundAmount('');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add funds');
    }
  });

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const res = await userService.uploadAvatar(file);
      updateUser(res.data.data);
      toast.success('Avatar updated!');
      queryClient.invalidateQueries(['userProfile']);
    } catch (error) {
      toast.error('Avatar upload failed');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const handleAddFunds = () => {
    const amount = parseFloat(fundAmount);
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    if (amount > 10000) {
      toast.error('Maximum top-up is $10,000');
      return;
    }
    addFundsMutation.mutate(amount);
  };

  const handleAdjustHealth = (type, direction) => {
    const newData = { ...healthData };
    if (type === 'weight') {
      newData.weight = direction === 'up' ? healthData.weight + 1 : Math.max(1, healthData.weight - 1);
    } else {
      newData.height = direction === 'up' ? healthData.height + 1 : Math.max(1, healthData.height - 1);
    }
    setHealthData(newData);
    updateHealthMutation.mutate({ [type]: String(newData[type]) });
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      toast.error('All fields are required');
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    changePasswordMutation.mutate(passwordData);
  };

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-4 md:p-8 animate-in fade-in zoom-in-95 duration-500">
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Personal Settings</h1>
            <p className="text-gray-500 mt-1">Manage your identity and medical record contact info.</p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Left Column - Main Info */}
            <div className="xl:col-span-2 space-y-8">
              <form onSubmit={handleSubmit} className="bg-white rounded-[40px] shadow-sm border border-gray-100 p-8 md:p-12 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-[100px]"></div>

                <h2 className="text-xl font-black text-gray-900 mb-10 flex items-center gap-3 uppercase tracking-tight">
                  <User className="text-primary" size={24} />
                  Basic Identification
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Identity Name</label>
                    <div className="relative">
                      <User className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        className="w-full pl-12 pr-6 py-4 rounded-3xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none font-bold text-gray-700 transition"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Secured Email (Immutable)</label>
                    <div className="relative">
                      <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        disabled
                        className="w-full pl-12 pr-6 py-4 rounded-3xl border border-gray-100 bg-gray-50 outline-none font-bold text-gray-400 cursor-not-allowed"
                        value={formData.email}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Contact Number</label>
                    <div className="relative">
                      <Phone className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        className="w-full pl-12 pr-6 py-4 rounded-3xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none font-bold text-gray-700 transition"
                        placeholder="+1 (555) 000-0000"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Current Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        className="w-full pl-12 pr-6 py-4 rounded-3xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none font-bold text-gray-700 transition"
                        placeholder="e.g. London, UK"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Date of Birth</label>
                    <div className="relative">
                      <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        type="date"
                        className="w-full pl-12 pr-6 py-4 rounded-3xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none font-bold text-gray-700 transition"
                        value={formData.dob}
                        onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Gender</label>
                    <div className="relative">
                      <Globe className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <select
                        className="w-full pl-12 pr-6 py-4 rounded-3xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none font-bold text-gray-700 transition appearance-none"
                        value={formData.gender}
                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-12">
                  <button
                    type="submit"
                    disabled={updateProfileMutation.isPending}
                    className="w-full md:w-auto px-12 py-4 bg-primary text-white rounded-[24px] font-black hover:bg-primary/90 transition shadow-xl shadow-primary/20 flex items-center justify-center gap-2 group disabled:opacity-50"
                  >
                    <Save size={20} className="group-hover:scale-110 transition" />
                    {updateProfileMutation.isPending ? 'Updating...' : 'Save Securely'}
                  </button>
                </div>
              </form>

              {/* Security Section */}
              <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 p-8 md:p-12">
                <h2 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-3 uppercase tracking-tight">
                  <ShieldCheck className="text-green-500" size={24} />
                  Account Security
                </h2>
                <div className="flex flex-col md:flex-row gap-6 p-6 bg-gray-50 rounded-3xl border border-gray-100">
                  <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-gray-400 shrink-0 shadow-sm">
                    <Lock size={20} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-extrabold text-gray-900 mb-1">Update Password</h4>
                    <p className="text-sm font-bold text-gray-500">Keep your medical data safe with a strong, rotated password.</p>
                  </div>
                  <button 
                    onClick={() => setShowChangePassword(true)}
                    className="px-6 py-3 bg-white border border-gray-200 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-100 transition shadow-sm"
                  >
                    Change Password
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column - Profile Media */}
            <div className="space-y-8">
              <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 p-10 text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-24 bg-primary/5"></div>

                <div className="relative inline-block mt-8">
                  <div className="w-40 h-40 rounded-[48px] bg-gray-100 border-8 border-white shadow-2xl overflow-hidden group">
                    {user?.avatar && !user.avatar.includes('placeholder') ? (
                      <img src={user.avatar} alt="" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                        <User size={64} />
                      </div>
                    )}
                    <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer">
                      <Camera className="text-white" size={32} />
                      <input type="file" className="hidden" onChange={handleAvatarUpload} accept="image/*" />
                    </label>
                  </div>
                </div>

                <div className="mt-8">
                  <h3 className="text-2xl font-black text-gray-900 tracking-tight">{formData.name}</h3>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mt-2 mb-8">Verified Account</p>

                  <div className="grid grid-cols-2 gap-4 mt-8">
                    <div className="bg-gray-50 p-4 rounded-3xl relative group/health">
                      <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">Weight</p>
                      <p className="text-xl font-black text-gray-900">{healthData.weight} kg</p>
                      <div className="flex gap-2 mt-2 justify-center opacity-0 group-hover/health:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleAdjustHealth('weight', 'down')}
                          className="p-1 bg-white rounded-lg shadow-sm hover:bg-gray-100 text-gray-400"
                        >
                          <Minus size={14} />
                        </button>
                        <button 
                          onClick={() => handleAdjustHealth('weight', 'up')}
                          className="p-1 bg-white rounded-lg shadow-sm hover:bg-gray-100 text-primary"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-3xl relative group/health">
                      <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Height</p>
                      <p className="text-xl font-black text-gray-900">{healthData.height} cm</p>
                      <div className="flex gap-2 mt-2 justify-center opacity-0 group-hover/health:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleAdjustHealth('height', 'down')}
                          className="p-1 bg-white rounded-lg shadow-sm hover:bg-gray-100 text-gray-400"
                        >
                          <Minus size={14} />
                        </button>
                        <button 
                          onClick={() => handleAdjustHealth('height', 'up')}
                          className="p-1 bg-white rounded-lg shadow-sm hover:bg-gray-100 text-blue-500"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Wallet Balance Card */}
              <div className="bg-primary rounded-[40px] p-10 text-white relative overflow-hidden shadow-2xl shadow-primary/20">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                <h3 className="text-xl font-black mb-1 uppercase tracking-tight flex items-center gap-2">
                  <CreditCard size={24} />
                  Wallet Balance
                </h3>
                <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-6">Available for Copayment</p>
                <div className="mb-8">
                  <p className="text-5xl font-black tracking-tighter">
                    ${walletBalance.toFixed(2)}
                  </p>
                </div>
                <button
                  onClick={() => setShowAddFunds(true)}
                  className="w-full py-4 bg-white text-primary rounded-[24px] font-black hover:bg-white/90 transition shadow-xl flex items-center justify-center gap-2"
                >
                  <Plus size={20} />
                  Add Funds
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Add Funds Modal */}
      {showAddFunds && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowAddFunds(false)} />
          <div className="relative bg-white rounded-[40px] shadow-2xl w-full max-w-md p-8 animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
                  <Wallet size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-gray-900">Add Funds</h2>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Current Balance: ${walletBalance.toFixed(2)}</p>
                </div>
              </div>
              <button onClick={() => setShowAddFunds(false)} className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400">
                <X size={20} />
              </button>
            </div>

            {/* Quick Amounts */}
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Quick Select</p>
            <div className="grid grid-cols-3 gap-3 mb-6">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  onClick={() => setFundAmount(String(amt))}
                  className={`py-3 rounded-2xl font-black text-sm transition border-2 ${fundAmount === String(amt)
                      ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20'
                      : 'bg-gray-50 text-gray-700 border-transparent hover:border-primary/30 hover:bg-primary/5'
                    }`}
                >
                  ${amt}
                </button>
              ))}
            </div>

            {/* Custom Amount */}
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Or Enter Custom Amount</p>
            <div className="relative mb-8">
              <DollarSign className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="number"
                min="1"
                max="10000"
                placeholder="e.g. 150"
                value={fundAmount}
                onChange={(e) => setFundAmount(e.target.value)}
                className="w-full pl-12 pr-6 py-4 rounded-3xl border-2 border-gray-100 bg-gray-50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-black text-gray-900 text-lg transition"
              />
            </div>

            {/* Summary */}
            {fundAmount && parseFloat(fundAmount) > 0 && (
              <div className="bg-green-50 border border-green-100 rounded-2xl p-4 mb-6 flex items-center gap-3">
                <CheckCircle size={18} className="text-green-500 shrink-0" />
                <p className="text-sm font-bold text-green-700">
                  New balance will be <span className="font-black">${(walletBalance + parseFloat(fundAmount || 0)).toFixed(2)}</span>
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => { setShowAddFunds(false); setFundAmount(''); }}
                className="flex-1 py-4 rounded-2xl border-2 border-gray-100 text-gray-600 font-black hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleAddFunds}
                disabled={addFundsMutation.isPending || !fundAmount || parseFloat(fundAmount) <= 0}
                className="flex-2 flex-1 py-4 bg-primary text-white rounded-2xl font-black hover:bg-primary/90 transition shadow-xl shadow-primary/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {addFundsMutation.isPending ? (
                  <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Adding...</>
                ) : (
                  <><Plus size={18} /> Add ${parseFloat(fundAmount || 0).toFixed(2)}</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showChangePassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowChangePassword(false)} />
          <div className="relative bg-white rounded-[40px] shadow-2xl w-full max-w-md p-8 animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
                  <Lock size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-gray-900">Update Password</h2>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Secure your account</p>
                </div>
              </div>
              <button onClick={() => setShowChangePassword(false)} className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Current Password</label>
                <div className="relative">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-12 pr-6 py-4 rounded-3xl border-2 border-gray-100 bg-gray-50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-bold text-gray-700 transition"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">New Password</label>
                <div className="relative">
                  <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-12 pr-6 py-4 rounded-3xl border-2 border-gray-100 bg-gray-50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-bold text-gray-700 transition"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Confirm New Password</label>
                <div className="relative">
                  <CheckCircle className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-12 pr-6 py-4 rounded-3xl border-2 border-gray-100 bg-gray-50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-bold text-gray-700 transition"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowChangePassword(false)}
                  className="flex-1 py-4 rounded-2xl border-2 border-gray-100 text-gray-600 font-black hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={changePasswordMutation.isPending}
                  className="flex-1 py-4 bg-primary text-white rounded-2xl font-black hover:bg-primary/90 transition shadow-xl shadow-primary/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {changePasswordMutation.isPending ? (
                    <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Updating...</>
                  ) : (
                    <><Save size={18} /> Save Password</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientProfile;
