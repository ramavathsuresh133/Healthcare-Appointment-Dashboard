import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  Check,
  Trash2,
  Calendar,
  Clock,
  MessageSquare,
  AlertCircle,
  Stethoscope,
  ChevronRight,
  MoreHorizontal
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { notificationService } from '../../services/notificationService';

const PatientNotifications = () => {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationService.getNotifications()
  });

  const notifications = data?.data?.data || [];

  const markReadMutation = useMutation({
    mutationFn: (id) => notificationService.markAsRead(id),
    onSuccess: () => queryClient.invalidateQueries(['notifications'])
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
      toast.success('All notifications marked as read');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => notificationService.deleteNotification(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
      toast.success('Notification deleted');
    }
  });

  const getIcon = (type) => {
    switch (type) {
      case 'appointment_confirmed': return <Calendar className="text-green-500" size={20} />;
      case 'appointment_cancelled': return <AlertCircle className="text-red-500" size={20} />;
      case 'prescription_created': return <Stethoscope className="text-blue-500" size={20} />;
      case 'message_received': return <MessageSquare className="text-purple-500" size={20} />;
      default: return <Bell className="text-gray-500" size={20} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Notification Center</h1>
              <p className="text-gray-500 mt-1">Stay updated with your healthcare journey.</p>
            </div>
            <button
              onClick={() => markAllReadMutation.mutate()}
              className="px-6 py-2.5 bg-white border border-gray-200 rounded-2xl text-gray-900 font-black text-xs uppercase tracking-widest hover:bg-gray-50 transition shadow-sm"
              disabled={markAllReadMutation.isPending || notifications.every(n => n.isRead)}
            >
              Mark All as Read
            </button>
          </div>

          <div className="max-w-4xl mx-auto space-y-4">
            {isLoading ? (
              [1, 2, 3].map(i => <div key={i} className="h-24 bg-white rounded-3xl animate-pulse border border-gray-100"></div>)
            ) : notifications.length > 0 ? (
              notifications.map((notif) => (
                <div
                  key={notif._id}
                  className={`group relative bg-white rounded-3xl p-6 border transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 ${notif.isRead ? 'border-gray-100 opacity-80' : 'border-primary/20 shadow-md shadow-primary/5'
                    }`}
                >
                  <div className="flex items-start gap-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border-2 border-white shadow-sm ${notif.isRead ? 'bg-gray-50' : 'bg-primary/5 ring-4 ring-primary/5'
                      }`}>
                      {getIcon(notif.type)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className={`font-black tracking-tight ${notif.isRead ? 'text-gray-700' : 'text-gray-900'}`}>
                          {notif.title}
                        </h3>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter flex items-center gap-1">
                          <Clock size={12} />
                          {new Date(notif.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className={`text-sm font-bold ${notif.isRead ? 'text-gray-500' : 'text-gray-600'}`}>
                        {notif.message}
                      </p>
                    </div>

                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition duration-300">
                      {!notif.isRead && (
                        <button
                          onClick={() => markReadMutation.mutate(notif._id)}
                          className="p-2.5 bg-green-50 text-green-600 rounded-xl hover:bg-green-100 transition"
                          title="Mark as read"
                        >
                          <Check size={18} />
                        </button>
                      )}
                      <button
                        onClick={() => deleteMutation.mutate(notif._id)}
                        className="p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  {!notif.isRead && (
                    <div className="absolute top-4 left-4 w-3 h-3 bg-primary rounded-full border-2 border-white shadow-sm"></div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-32 bg-white rounded-[40px] border border-gray-100 flex flex-col items-center">
                <div className="w-24 h-24 bg-gray-50 rounded-3xl flex items-center justify-center mb-8">
                  <Bell size={48} className="text-gray-200" />
                </div>
                <h3 className="text-3xl font-black text-gray-900 tracking-tight">All caught up!</h3>
                <p className="text-gray-500 mt-4 max-w-sm font-bold uppercase text-[10px] tracking-widest leading-loose">
                  Your inbox is empty. We'll alert you here for any updates on your consultations.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default PatientNotifications;
