import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  Users,
  MessageSquare,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  BarChart3,
  DollarSign,
  Stethoscope,
  Activity,
} from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../store/authStore';

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavItems = () => {
    const baseItems = [
      { icon: LayoutDashboard, label: 'Dashboard', path: 'dashboard' },
      { icon: Calendar, label: 'Appointments', path: 'appointments' },
      { icon: MessageSquare, label: 'Chat', path: 'chat' },
      { icon: Activity, label: 'Medical History', path: 'history' },
      { icon: FileText, label: 'Prescriptions', path: 'prescriptions' },
      { icon: Settings, label: 'Profile', path: 'profile' },
    ];

    if (user?.role === 'doctor') {
      return [
        { icon: LayoutDashboard, label: 'Dashboard', path: 'dashboard' },
        { icon: Calendar, label: 'Appointments', path: 'appointments' },
        { icon: Users, label: 'Patients', path: 'patients' },
        { icon: Calendar, label: 'Availability', path: 'availability' },
        { icon: MessageSquare, label: 'Chat', path: 'chat' },
        { icon: FileText, label: 'Prescriptions', path: 'prescriptions' },
        { icon: BarChart3, label: 'Reports', path: 'reports' },
        { icon: DollarSign, label: 'Earnings', path: 'earnings' },
        { icon: Settings, label: 'Profile', path: 'profile' },
      ];
    }

    if (user?.role === 'admin') {
      return [
        { icon: LayoutDashboard, label: 'Dashboard', path: 'dashboard' },
        { icon: Users, label: 'Users', path: 'users' },
        { icon: Calendar, label: 'Appointments', path: 'appointments' },
        { icon: BarChart3, label: 'Reports', path: 'reports' },
      ];
    }

    return baseItems;
  };

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 md:hidden bg-primary text-white p-3 rounded-full shadow-lg z-40"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`${isOpen ? 'translate-x-0' : '-translate-x-full'
          } md:translate-x-0 fixed md:sticky top-16 left-0 h-[calc(100vh-64px)] w-64 bg-dark text-white transition-transform duration-300 z-30 overflow-y-auto`}
      >
        <div className="p-6 space-y-8">
          {/* User Info */}
          <div className="text-center border-b border-gray-700 pb-4">
            <div className="w-12 h-12 bg-primary rounded-full mx-auto mb-2 flex items-center justify-center font-bold">
              {user?.name?.charAt(0)}
            </div>
            <p className="font-semibold">{user?.name}</p>
            <p className="text-sm text-gray-400 capitalize">{user?.role}</p>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-2">
            {getNavItems().map((item) => (
              <Link
                key={item.path}
                to={`/${user?.role}/${item.path}`}
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors group"
                onClick={() => setIsOpen(false)}
              >
                <item.icon size={20} className="group-hover:text-primary" />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Logout */}
          <div className="border-t border-gray-700 pt-4">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-danger transition-colors text-left"
            >
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 md:hidden z-20"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default Sidebar;
