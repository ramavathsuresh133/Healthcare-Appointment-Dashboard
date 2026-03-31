import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  ShieldAlert,
  Trash2,
  BadgeCheck,
  UserX,
  MoreVertical,
  Mail,
  User as UserIcon
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { adminService } from '../../services/adminService';

const AdminUsers = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: () => adminService.getAllUsers()
  });

  const users = data?.data?.data || [];

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const verifyMutation = useMutation({
    mutationFn: (id) => adminService.verifyDoctor(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['adminUsers']);
      toast.success('Doctor verified successfully');
    }
  });

  const rejectMutation = useMutation({
    mutationFn: (id) => adminService.rejectDoctor(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['adminUsers']);
      toast.error('Doctor profile rejected');
    }
  });

  const suspendMutation = useMutation({
    mutationFn: ({ id, isSuspended }) => isSuspended ? adminService.unsuspendUser(id) : adminService.suspendUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['adminUsers']);
      toast.success('User status updated');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminService.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['adminUsers']);
      toast.success('User permanently removed');
    }
  });

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="mb-10">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Identity Management</h1>
            <p className="text-gray-500 mt-1">Manage platform participants and verify professional credentials.</p>
          </div>

          <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-4 w-full md:w-auto">
                <div className="relative flex-1 md:w-80">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-primary/20 outline-none font-bold text-sm transition"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-2xl">
                  <Filter size={16} className="text-gray-400" />
                  <select
                    className="bg-transparent border-none outline-none font-black text-[10px] uppercase tracking-widest text-gray-700 cursor-pointer"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                  >
                    <option value="all">All Roles</option>
                    <option value="patient">Patients</option>
                    <option value="doctor">Doctors</option>
                    <option value="admin">Admins</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4">
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Total: {filteredUsers.length}</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50/50">
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">User Profile</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Platform Role</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Verification</th>
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                    <th className="px-8 py-5 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {isLoading ? (
                    [1, 2, 3, 4].map(i => <tr key={i} className="animate-pulse"><td colSpan="5" className="px-8 py-6 h-12 bg-gray-50/30"></td></tr>)
                  ) : filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50/60 transition group">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center font-black text-primary border border-gray-100 overflow-hidden shadow-sm">
                            {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : user.name[0]}
                          </div>
                          <div>
                            <p className="font-extrabold text-gray-900 leading-none mb-1">{user.name}</p>
                            <p className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                              <Mail size={12} /> {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${user.role === 'doctor' ? 'bg-purple-50 text-purple-600 border-purple-100' :
                            user.role === 'admin' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-blue-50 text-blue-600 border-blue-100'
                          }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        {user.role === 'doctor' ? (
                          <div className="flex items-center gap-2">
                            {user.isVerified ? (
                              <span className="flex items-center gap-1.5 text-[10px] font-black text-green-500 uppercase">
                                <BadgeCheck size={16} /> Verified
                              </span>
                            ) : (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => verifyMutation.mutate(user._id)}
                                  className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition"
                                  title="Approve Profile"
                                >
                                  <CheckCircle size={18} />
                                </button>
                                <button
                                  onClick={() => rejectMutation.mutate(user._id)}
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                                  title="Reject Profile"
                                >
                                  <XCircle size={18} />
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">N/A</span>
                        )}
                      </td>
                      <td className="px-8 py-5">
                        <span className={`flex items-center gap-1.5 text-[10px] font-black uppercase ${user.isSuspended ? 'text-red-500' : 'text-green-500'}`}>
                          {user.isSuspended ? <UserX size={14} /> : <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>}
                          {user.isSuspended ? 'Suspended' : 'Active'}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => suspendMutation.mutate({ id: user._id, isSuspended: user.isSuspended })}
                            className={`p-2.5 rounded-xl transition shadow-sm border ${user.isSuspended
                                ? 'bg-green-50 text-green-600 border-green-100 hover:bg-green-100'
                                : 'bg-orange-50 text-orange-600 border-orange-100 hover:bg-orange-100'
                              }`}
                            title={user.isSuspended ? 'Activate User' : 'Suspend User'}
                          >
                            <ShieldAlert size={18} />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm('Are you sure you want to permanently delete this user?')) {
                                deleteMutation.mutate(user._id);
                              }
                            }}
                            className="p-2.5 bg-red-50 text-red-600 border border-red-100 rounded-xl hover:bg-red-100 transition shadow-sm"
                            title="Delete Permanently"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminUsers;
