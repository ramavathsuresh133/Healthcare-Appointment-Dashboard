import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, X, User } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useQuery } from '@tanstack/react-query';
import { notificationService } from '../services/notificationService';
import { useState } from 'react';

const Navbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const { data: unreadData } = useQuery({
    queryKey: ['notificationsUnreadCount'],
    queryFn: () => notificationService.getUnreadCount(),
    enabled: !!user,
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
  });

  const unreadCount = unreadData?.data?.data?.count ?? unreadData?.data?.data ?? 0;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleLink = () => {
    switch (user?.role) {
      case 'doctor':
        return '/doctor/dashboard';
      case 'admin':
        return '/admin/dashboard';
      default:
        return '/patient/dashboard';
    }
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to={getRoleLink()} className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">HC</span>
            </div>
            <span className="hidden sm:inline font-bold text-lg text-dark">
              HealthCare
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            {user && (
              <>
                <Link
                  to={`/${user.role}/profile`}
                  className="text-gray-600 hover:text-primary transition"
                >
                  <User size={20} />
                </Link>
                <Link
                  to={`/${user.role}/notifications`}
                  className="relative text-gray-600 hover:text-primary transition"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-danger text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-gray-600 hover:text-danger transition flex items-center gap-2"
                >
                  <LogOut size={20} />
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setShowMenu(!showMenu)}
          >
            {showMenu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {showMenu && (
          <div className="md:hidden border-t py-4 space-y-4">
            {user && (
              <>
                <Link
                  to={`/${user.role}/profile`}
                  className="block text-gray-600 hover:text-primary transition"
                >
                  Profile
                </Link>
                <Link
                  to={`/${user.role}/notifications`}
                  className="block text-gray-600 hover:text-primary transition"
                >
                  Notifications ({unreadCount})
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left text-gray-600 hover:text-danger transition"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
