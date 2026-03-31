import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { Phone, PhoneOff, Video, VideoOff, Mic, MicOff, User, Monitor, Maximize } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { useAuthStore } from '../store/authStore';
import { toast } from 'react-hot-toast';

const VideoCall = () => {
    const { appointmentId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { socket } = useSocket();
    const { user } = useAuthStore();

    const [localStream, setLocalStream] = useState(null);
    const [remoteStream, setRemoteStream] = useState(null);
    const [isAudioMuted, setIsAudioMuted] = useState(false);
    const [isVideoMuted, setIsVideoMuted] = useState(false);
    const [isRemoteAudioMuted, setIsRemoteAudioMuted] = useState(false);
    const [callStatus, setCallStatus] = useState('idle'); // idle, calling, ringing, connected, ended
    const [incomingCallData, setIncomingCallData] = useState(null);
    const [callDuration, setCallDuration] = useState(0);
    const [activePartnerId, setActivePartnerId] = useState(null);

    const targetId = location.state?.targetId;
    const targetName = location.state?.targetName;
    const isIncoming = location.state?.incoming;

    const peerConnectionRef = useRef(null);
    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const durationIntervalRef = useRef(null);
    const localStreamRef = useRef(null);

    const ICE_SERVERS = {
        iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
            { urls: 'stun:stun2.l.google.com:19302' },
            { urls: 'stun:stun3.l.google.com:19302' },
            { urls: 'stun:stun4.l.google.com:19302' },
        ],
    };

    useEffect(() => {
        if (!socket) return;

        socket.on('incoming_call', (data) => {
            setIncomingCallData(data);
            setCallStatus('ringing');
        });

        socket.on('receive_offer', async (data) => {
            await handleReceiveOffer(data);
        });

        socket.on('receive_answer', async (data) => {
            if (peerConnectionRef.current) {
                await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(data.answer));
            }
        });

        socket.on('receive_ice_candidate', async (data) => {
            if (peerConnectionRef.current && data.candidate) {
                try {
                    await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(data.candidate));
                } catch (e) {
                    console.error('Error adding ICE candidate', e);
                }
            }
        });

        socket.on('call_ended', () => {
            toast('Call ended by the other person');
            endCall(false);
        });

        socket.on('call_rejected_by_user', () => {
            toast('Call was rejected');
            endCall(false);
        });

        return () => {
            socket.off('incoming_call');
            socket.off('receive_offer');
            socket.off('receive_answer');
            socket.off('receive_ice_candidate');
            socket.off('call_ended');
            socket.off('call_rejected_by_user');
        };
    }, [socket]);

    useEffect(() => {
        if (callStatus !== 'idle') return;

        if (isIncoming && targetId) {
            // Navigated here from chat page incoming call handler
            setIncomingCallData({
                callerId: targetId,
                callerName: targetName || 'Caller',
                callId: appointmentId,
            });
            setActivePartnerId(targetId);
            setCallStatus('ringing');
        } else if (targetId) {
            setActivePartnerId(targetId);
            initiateCall();
        }
        return () => {
            if (durationIntervalRef.current) clearInterval(durationIntervalRef.current);
        };
    }, [targetId]);

    const startDurationTimer = () => {
        if (durationIntervalRef.current) clearInterval(durationIntervalRef.current);
        setCallDuration(0);
        durationIntervalRef.current = setInterval(() => {
            setCallDuration(prev => prev + 1);
        }, 1000);
    };

    const formatDuration = (seconds) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const initMedia = async () => {
        try {
            console.log('Requesting media access (Video + Audio)...');
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            localStreamRef.current = stream;
            setLocalStream(stream);
            if (localVideoRef.current) {
                localVideoRef.current.srcObject = stream;
            }
            return stream;
        } catch (err) {
            console.warn('Initial getUserMedia failed, trying audio only...', err);
            try {
                const audioStream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
                localStreamRef.current = audioStream;
                setLocalStream(audioStream);
                setIsVideoMuted(true);
                toast.success('Joined with audio only');
                return audioStream;
            } catch (audioErr) {
                console.error('All media access attempts failed', audioErr);
                setCallStatus('media_denied');
                // Consolidate into one descriptive toast if needed, but the status change will handle the UI
                return null;
            }
        }
    };

    const createPeerConnection = (targetUserId) => {
        const pc = new RTCPeerConnection(ICE_SERVERS);

        pc.onicecandidate = (event) => {
            if (event.candidate) {
                socket.emit('ice_candidate', {
                    targetId: targetUserId,
                    candidate: event.candidate,
                });
            }
        };

        pc.ontrack = (event) => {
            setRemoteStream(event.streams[0]);
            // Attempt to play remote stream to fix audio block
            if (remoteVideoRef.current) {
                remoteVideoRef.current.srcObject = event.streams[0];
                remoteVideoRef.current.play().catch(e => {
                    console.error("Autoplay prevented:", e);
                    toast("Click anywhere on screen to allow audio", { icon: "🔊" });
                });
            }
        };

        peerConnectionRef.current = pc;
        return pc;
    };

    const initiateCall = async () => {
        const stream = await initMedia();
        if (!stream) {
            // Let the user see the media_denied UI for a moment or redirect
            setTimeout(() => navigate(-1), 3000);
            return;
        }

        setCallStatus('calling');
        socket.emit('call_initiate', {
            recipientId: targetId,
            callerId: user._id || user.id,
            callerName: user.name,
            callId: appointmentId,
        });
    };

    const acceptCall = async () => {
        if (!incomingCallData) return;

        const stream = await initMedia();
        if (!stream) {
            // initMedia handles setting the 'media_denied' status
            return;
        }

        setCallStatus('connected');
        startDurationTimer();
        const partnerId = incomingCallData.callerId;
        setActivePartnerId(partnerId);
        const pc = createPeerConnection(partnerId);

        stream.getTracks().forEach(track => pc.addTrack(track, stream));

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        socket.emit('call_offer', {
            recipientId: incomingCallData.callerId,
            callerId: user._id || user.id,
            offer,
        });
    };

    const rejectCall = () => {
        if (incomingCallData) {
            socket.emit('call_rejected', {
                callerId: incomingCallData.callerId,
            });
            setCallStatus('idle');
            setIncomingCallData(null);
            navigate(-1);
        }
    };

    const handleReceiveOffer = async (data) => {
        setCallStatus('connected');
        startDurationTimer();
        setActivePartnerId(data.callerId);
        const pc = createPeerConnection(data.callerId);

        const stream = localStreamRef.current;
        if (stream) {
            stream.getTracks().forEach(track => pc.addTrack(track, stream));
        }

        await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        socket.emit('call_answer', {
            callerId: data.callerId,
            answer,
        });
    };

    const endCall = (emitEvent = true) => {
        const stream = localStreamRef.current;
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
        if (peerConnectionRef.current) {
            peerConnectionRef.current.close();
        }

        if (emitEvent && socket) {
            const partnerId = activePartnerId || (incomingCallData ? incomingCallData.callerId : targetId);
            console.log('Ending call. Partner ID:', partnerId);
            if (partnerId) {
                socket.emit('call_end', { recipientId: partnerId });
            }
        }

        if (durationIntervalRef.current) clearInterval(durationIntervalRef.current);
        localStreamRef.current = null;
        setLocalStream(null);
        setRemoteStream(null);
        setCallStatus('ended');
        navigate(-1);
    };

    const toggleAudio = () => {
        const stream = localStreamRef.current;
        if (stream) {
            const audioTrack = stream.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = isAudioMuted;
                setIsAudioMuted(!isAudioMuted);
            }
        }
    };

    const toggleVideo = () => {
        const stream = localStreamRef.current;
        if (stream) {
            const videoTrack = stream.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = isVideoMuted;
                setIsVideoMuted(!isVideoMuted);
            }
        }
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable full-screen mode: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    };

    // Calculate avatar letter
    const displayName = (incomingCallData?.callerName || targetName || 'User');
    const avatarLetter = displayName.replace('Dr. ', '').charAt(0).toUpperCase();

    return (
        <div className="fixed inset-0 min-h-screen bg-[#1c2128] overflow-hidden flex items-center justify-center font-sans z-[9000]">

            {/* Background Blur Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/20 blur-[150px] rounded-full mix-blend-screen opacity-50"></div>
                <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-blue-500/20 blur-[120px] rounded-full mix-blend-screen opacity-50"></div>
            </div>

            {/* Remote Video (Full Screen) */}
            <div className="absolute inset-0 w-full h-full flex items-center justify-center">
                <video
                    ref={remoteVideoRef}
                    autoPlay
                    playsInline
                    className={`w-full h-full object-cover transition-opacity duration-500 ${remoteStream ? 'opacity-100' : 'opacity-0'}`}
                    onClick={() => {
                        // Fix for browser autoplay policy blocking audio before interaction
                        if (remoteVideoRef.current) {
                            remoteVideoRef.current.play().catch(e => console.log("Audio block persisting"));
                        }
                    }}
                />

                {(!remoteStream || isRemoteAudioMuted) && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <div className="w-40 h-40 bg-[#2d333b] rounded-[40px] shadow-2xl flex items-center justify-center mb-8 border border-white/5 relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent"></div>
                            <span className="text-[72px] font-black text-gray-400/80 select-none">{avatarLetter}</span>
                        </div>
                        <h2 className="text-[32px] font-extrabold text-white mb-3 tracking-tight drop-shadow-lg">
                            {displayName}
                        </h2>
                        {callStatus === 'connected' && (
                            <div className="flex items-center gap-2 drop-shadow-md">
                                <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.6)]"></div>
                                <span className="text-gray-300 font-bold tracking-widest text-sm">{formatDuration(callDuration)}</span>
                            </div>
                        )}
                        {callStatus === 'ringing' && <p className="text-gray-400 font-bold tracking-widest uppercase text-sm animate-pulse mt-2">Incoming Call...</p>}
                        {callStatus === 'calling' && <p className="text-gray-400 font-bold tracking-widest uppercase text-sm animate-pulse mt-2">Calling...</p>}
                    </div>
                )}
            </div>

            {/* Local Video (Floating PIP) */}
            <div className={`absolute top-6 right-6 md:top-8 md:right-8 w-32 h-44 md:w-48 md:h-64 bg-[#2d333b] rounded-3xl overflow-hidden shadow-2xl border border-white/10 transition-all duration-500 z-10 ${(!localStream || isVideoMuted) ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
                <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                />
            </div>

            {/* Local Muted Indicator (Replaces PIP when camera is off but in call) */}
            {localStream && isVideoMuted && callStatus === 'connected' && (
                <div className="absolute top-6 right-6 md:top-8 md:right-8 w-32 h-44 md:w-48 md:h-64 bg-[#2d333b]/80 backdrop-blur-md rounded-3xl overflow-hidden shadow-2xl border border-white/10 flex items-center justify-center z-10">
                    <div className="w-16 h-16 bg-[#1c2128] rounded-full flex items-center justify-center text-gray-400">
                        <VideoOff size={24} />
                    </div>
                </div>
            )}

            {/* Incoming Call Overlay */}
            {callStatus === 'ringing' && incomingCallData && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-50">
                    <div className="p-10 rounded-[40px] flex flex-col items-center max-w-sm w-full animate-in zoom-in-95 fade-in duration-300">
                        <div className="w-32 h-32 bg-[#2d333b] rounded-full flex items-center justify-center mb-8 shadow-[0_0_50px_rgba(255,255,255,0.05)] border border-white/10 relative">
                            <div className="absolute inset-0 rounded-full border-2 border-primary/50 animate-ping"></div>
                            <span className="text-5xl font-black text-white">{incomingCallData.callerName.replace('Dr. ', '').charAt(0)}</span>
                        </div>
                        <h3 className="text-3xl font-black text-white mb-2">{incomingCallData.callerName}</h3>
                        <p className="text-gray-400 font-bold tracking-widest uppercase text-xs mb-12">Incoming Video Call</p>

                        <div className="flex gap-8 w-full justify-center">
                            <button
                                onClick={rejectCall}
                                className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition-all hover:scale-110 shadow-[0_10px_20px_rgba(239,68,68,0.3)]"
                            >
                                <PhoneOff size={28} />
                            </button>
                            <button
                                onClick={acceptCall}
                                className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center transition-all hover:scale-110 shadow-[0_10px_20px_rgba(34,197,94,0.3)] animate-pulse"
                            >
                                <Phone size={28} />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Media Denied Overlay */}
            {callStatus === 'media_denied' && (
                <div className="absolute inset-0 bg-black/90 backdrop-blur-2xl flex items-center justify-center z-[10000]">
                    <div className="p-10 rounded-[40px] flex flex-col items-center max-w-lg w-full animate-in zoom-in-95 fade-in duration-300 text-center">
                        <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mb-8 border border-red-500/50">
                            <MicOff size={40} className="text-red-500" />
                        </div>
                        <h3 className="text-3xl font-black text-white mb-4">Media Access Required</h3>
                        <p className="text-gray-400 font-bold leading-relaxed mb-10">
                            We couldn't access your microphone or camera. This is required for video calls.
                            <br /><br />
                            <span className="text-primary italic">To fix this: Click the 🔒 Lock icon in your browser's address bar and set Microphone/Camera to 'Allow'.</span>
                        </p>

                        <div className="flex gap-4 w-full">
                            <button
                                onClick={() => navigate(-1)}
                                className="flex-1 py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-black transition"
                            >
                                Go Back
                            </button>
                            <button
                                onClick={() => window.location.reload()}
                                className="flex-1 py-4 bg-primary text-white rounded-2xl font-black hover:bg-primary/90 transition shadow-xl shadow-primary/30"
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Controls Bar (Telegram Style) */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-6 z-20">
                {/* Microhpone */}
                <button
                    onClick={toggleAudio}
                    className={`w-[60px] h-[60px] rounded-full flex items-center justify-center transition-all ${isAudioMuted ? 'bg-white text-gray-900' : 'bg-[#2d333b] hover:bg-[#3d444d] text-white'} shadow-xl border border-white/5`}
                >
                    {isAudioMuted ? <MicOff size={24} /> : <Mic size={24} />}
                </button>

                {/* Camera */}
                <button
                    onClick={toggleVideo}
                    className={`w-[60px] h-[60px] rounded-full flex items-center justify-center transition-all ${isVideoMuted ? 'bg-white text-gray-900' : 'bg-[#2d333b] hover:bg-[#3d444d] text-white'} shadow-xl border border-white/5`}
                >
                    {isVideoMuted ? <VideoOff size={24} /> : <Video size={24} />}
                </button>

                {/* Hang Up (Prominent Red) */}
                <button
                    onClick={() => endCall(true)}
                    className="w-[72px] h-[72px] mx-2 rounded-[28px] bg-red-500 hover:bg-red-600 text-white transition-all shadow-[0_10px_30px_rgba(239,68,68,0.4)] flex items-center justify-center hover:scale-105"
                >
                    <PhoneOff size={32} />
                </button>

                {/* Fullscreen */}
                <button
                    onClick={toggleFullscreen}
                    className="w-[60px] h-[60px] rounded-full bg-[#2d333b] hover:bg-[#3d444d] text-white flex items-center justify-center transition-all shadow-xl border border-white/5 hidden sm:flex"
                >
                    <Maximize size={24} />
                </button>
            </div>
        </div>
    );
};

export default VideoCall;
