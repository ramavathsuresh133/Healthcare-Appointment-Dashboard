import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

/**
 * Global handler for incoming calls.
 * This component runs at the app level so incoming calls are received
 * no matter which page the user is on. It navigates to the VideoCall page.
 */
const IncomingCallHandler = () => {
  const { socket } = useSocket();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!socket || !user) return;

    const handleIncomingCall = (data) => {
      // If already on a video-call page, let VideoCall.jsx handle it
      if (location.pathname.includes('video-call')) return;

      // Only handle call in the active tab to prevent multi-tab "toast spam" and media conflicts
      if (document.visibilityState !== 'visible') {
        console.log('Incoming call received in background tab, ignoring.');
        return;
      }

      const role = user.role || 'patient';
      const callId = data.callId || Date.now();
      const callPath = `/${role}/video-call/${callId}`;

      toast(`Incoming call from ${data.callerName || 'Someone'}...`, {
        icon: '📞',
        duration: 5000,
      });

      navigate(callPath, {
        state: {
          targetId: data.callerId,
          targetName: data.callerName || 'Caller',
          incoming: true,
        },
      });
    };

    socket.on('incoming_call', handleIncomingCall);
    return () => {
      socket.off('incoming_call', handleIncomingCall);
    };
  }, [socket, user, navigate, location.pathname]);

  return null;
};

export default IncomingCallHandler;
