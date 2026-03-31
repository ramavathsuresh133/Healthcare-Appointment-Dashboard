import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Send,
  Search,
  MoreVertical,
  Paperclip,
  Smile,
  User,
  Clock,
  Check,
  CheckCheck,
  MessageSquare,
  Users,
  Phone,
  Video,
  Info,
  PhoneOff,
  Mic,
  MicOff,
  VideoOff,
  Volume2,
  X,
  Maximize2,
  File,
  Download,
  Trash2
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { messageService } from '../../services/messageService';
import { useSocket } from '../../context/SocketContext';
import { useAuthStore } from '../../store/authStore';

const DoctorChat = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { socket, isConnected } = useSocket();
  const queryClient = useQueryClient();
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  // Input & Attachment States
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);
  const emojiPickerRef = useRef(null);

  const getServerUrl = () => {
    return import.meta.env.VITE_API_URL.replace('/api', '');
  };

  const getFileUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${getServerUrl()}${url}`;
  };
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (selectedConversation?._id && socket) {
      socket.emit('join_conversation', selectedConversation._id);
      messageService.markAsRead(selectedConversation._id);

      return () => {
        socket.emit('leave_conversation', selectedConversation._id);
      };
    }
  }, [selectedConversation, socket]);

  const { data: convData, isLoading: convLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => messageService.getConversations()
  });

  const { data: msgData, isLoading: msgLoading } = useQuery({
    queryKey: ['messages', selectedConversation?._id],
    queryFn: () => messageService.getMessages(selectedConversation?._id),
    enabled: !!selectedConversation?._id
  });

  const conversations = convData?.data?.data || [];
  const messages = msgData?.data?.data || [];

  // Navigate to VideoCall page for calls (has real WebRTC)
  const navigateToCall = (type) => {
    if (!selectedConversation) return;
    const otherParticipant = selectedConversation.participants?.find(p => {
      const pId = p._id?.toString() || p.toString();
      const uId = user?.id?.toString() || user?._id?.toString();
      return pId !== uId;
    });
    if (!otherParticipant) return;

    navigate(`/doctor/video-call/${Date.now()}`, {
      state: {
        targetId: otherParticipant._id || otherParticipant,
        targetName: otherParticipant.name || 'Patient',
      }
    });
  };

  // Handle incoming calls — navigate to VideoCall page
  useEffect(() => {
    if (!socket) return;

    const handleIncomingCall = (data) => {
      navigate(`/doctor/video-call/${data.callId || Date.now()}`, {
        state: {
          targetId: data.callerId,
          targetName: data.callerName || 'Patient',
          incoming: true,
        }
      });
    };

    socket.on('incoming_call', handleIncomingCall);
    return () => {
      socket.off('incoming_call', handleIncomingCall);
    };
  }, [socket, navigate]);

  const filteredConversations = conversations.filter(conv => {
    const other = conv.participants?.find(p => {
      const pId = p._id?.toString() || p.toString();
      const uId = user?.id?.toString() || user?._id?.toString();
      return pId !== uId;
    });

    if (!other) return false;

    const cleanedSearch = searchTerm.trim().toLowerCase().replace(/^dr\.?\s+/i, '').replace(/\.+$/, '');
    const cleanedName = (other.name || '').toLowerCase().replace(/^dr\.?\s+/i, '');

    return cleanedName.includes(cleanedSearch) || (other.name || '').toLowerCase().includes(searchTerm.toLowerCase().trim());
  });

  useEffect(() => {
    if (location.state?.conversationId && conversations.length > 0) {
      const conv = conversations.find(c => c._id === location.state.conversationId);
      if (conv) setSelectedConversation(conv);
    }
  }, [location.state, conversations]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (payload) => {
      if (payload.conversationId === selectedConversation?._id && selectedConversation?._id) {
        queryClient.setQueryData(['messages', selectedConversation._id], (oldData) => {
          const oldMessages = oldData?.data?.data || [];
          return {
            ...oldData,
            data: {
              ...(oldData?.data || {}),
              data: [...oldMessages, payload]
            }
          };
        });
      }
      queryClient.invalidateQueries(['conversations']);
    };

    const handleMessagesRead = (payload) => {
      if (payload.conversationId === selectedConversation?._id) {
        queryClient.invalidateQueries(['messages', selectedConversation._id]);
      }
    };

    const handleMessageDeleted = (payload) => {
      if (payload.conversationId.toString() === selectedConversation?._id?.toString()) {
        queryClient.setQueryData(['messages', selectedConversation._id], (oldData) => {
          const oldMessages = oldData?.data?.data || [];
          return {
            ...oldData,
            data: {
              ...(oldData?.data || {}),
              data: oldMessages.filter(m => m._id !== payload.messageId)
            }
          };
        });
      }
    };

    const handleConversationDeleted = (payload) => {
      if (payload.conversationId.toString() === selectedConversation?._id?.toString()) {
        setSelectedConversation(null);
        toast.error('This conversation has been deleted');
      }
      queryClient.invalidateQueries(['conversations']);
    };

    socket.on('receive_message', handleNewMessage);
    socket.on('messages_read', handleMessagesRead);
    socket.on('message_deleted', handleMessageDeleted);
    socket.on('conversation_deleted', handleConversationDeleted);
    return () => {
      socket.off('receive_message', handleNewMessage);
      socket.off('messages_read', handleMessagesRead);
      socket.off('message_deleted', handleMessageDeleted);
      socket.off('conversation_deleted', handleConversationDeleted);
    };
  }, [socket, selectedConversation, queryClient, user]);

  // Close emoji picker on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const res = await messageService.uploadFile(file);
      if (res.data.success) {
        const { fileUrl, fileType, fileName } = res.data.data;
        // Directly send message with file
        await sendMutation.mutateAsync({
          content: `Attached file: ${fileName}`,
          fileUrl,
          fileType,
          fileName
        });
        toast.success('File uploaded and sent');
      }
    } catch (error) {
      toast.error('Failed to upload file');
    } finally {
      setIsUploading(false);
    }
  };

  const addEmoji = (emoji) => {
    setMessageText(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  // Close emoji picker on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const sendMutation = useMutation({
    mutationFn: (data) => {
      const payload = typeof data === 'string'
        ? { content: data, conversationId: selectedConversation?._id }
        : { ...data, conversationId: selectedConversation?._id };

      return messageService.sendMessage(payload);
    },
    onSuccess: () => {
      setMessageText('');
      queryClient.invalidateQueries(['messages', selectedConversation?._id]);
    }
  });

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (messageText.trim()) {
      sendMutation.mutate(messageText);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Delete this message for everyone?')) return;
    try {
      await messageService.deleteMessage(messageId);
      toast.success('Message deleted');
    } catch (error) {
      toast.error('Failed to delete message');
    }
  };

  const handleDeleteChat = async () => {
    if (!window.confirm('Delete entire conversation for both sides? This cannot be undone.')) return;
    try {
      await messageService.deleteConversation(selectedConversation._id);
      setSelectedConversation(null);
      toast.success('Chat deleted successfully');
    } catch (error) {
      toast.error('Failed to delete chat');
    }
  };

  return (
    <div className="flex h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 flex overflow-hidden p-4 md:p-6 gap-6">
          {/* Conversation List */}
          <div className="w-full md:w-80 lg:w-96 flex flex-col bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden shrink-0">
            <div className="p-6 border-b border-gray-50">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-black text-gray-900 tracking-tight">Messages</h2>
                <span className="text-[10px] font-black text-gray-400 uppercase bg-gray-50 px-2 py-1 rounded-lg">
                  Total: {conversations.length}
                </span>
              </div>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search patients..."
                  className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-primary/20 outline-none text-sm font-bold transition"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
              {convLoading ? (
                [1, 2, 3].map(i => <div key={i} className="p-6 animate-pulse bg-gray-50/30"></div>)
              ) : filteredConversations.length > 0 ? (
                filteredConversations.map((conv) => {
                  const otherParticipant = conv.participants?.find(p => {
                    const pId = p._id?.toString() || p.toString();
                    const uId = user?.id?.toString() || user?._id?.toString();
                    return pId !== uId;
                  });
                  return (
                    <button
                      key={conv._id}
                      onClick={() => setSelectedConversation(conv)}
                      className={`w-full p-6 text-left flex items-center gap-4 hover:bg-primary/5 transition group ${selectedConversation?._id === conv._id ? 'bg-primary/5' : ''}`}
                    >
                      <div className="relative">
                        <div className="w-12 h-12 rounded-2xl bg-gray-100 border-2 border-white shadow-sm overflow-hidden flex-shrink-0">
                          {otherParticipant?.avatar ? (
                            <img src={otherParticipant.avatar} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-blue-100 text-blue-600 font-black">
                              {otherParticipant?.name?.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline mb-0.5">
                          <h4 className="font-extrabold text-gray-900 truncate group-hover:text-primary transition">{otherParticipant?.name}</h4>
                          <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">
                            {conv.lastMessage ? new Date(conv.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-gray-500 truncate opacity-70">
                          {conv.lastMessage?.content || 'No messages yet'}
                        </p>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="p-12 text-center">
                  <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">No conversations</p>
                </div>
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div className="flex-1 flex flex-col bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden relative">
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <div className="p-4 px-6 border-b border-gray-50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden">
                      {(() => {
                        const patient = selectedConversation.participants?.find(p => {
                          const pId = p._id?.toString() || p.toString();
                          const uId = user?.id?.toString() || user?._id?.toString();
                          return pId !== uId;
                        });
                        return patient?.avatar ? (
                          <img src={patient.avatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-blue-100 text-blue-600 font-black text-sm uppercase">
                            {patient?.name?.charAt(0) || <User size={16} />}
                          </div>
                        );
                      })()}
                    </div>
                    <div>
                      <h3 className="font-black text-gray-900 tracking-tight">
                        {(() => {
                          const patient = selectedConversation.participants?.find(p => {
                            const pId = p._id?.toString() || p.toString();
                            const uId = user?.id?.toString() || user?._id?.toString();
                            return pId !== uId;
                          });
                          return patient?.name || 'Unknown Patient';
                        })()}
                      </h3>
                      <p className="text-[10px] font-black text-green-500 uppercase tracking-widest flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> Online
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigateToCall('voice')}
                      className="p-2.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-xl transition"
                    >
                      <Phone size={18} />
                    </button>
                    <button
                      onClick={() => navigateToCall('video')}
                      className="p-2.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-xl transition"
                    >
                      <Video size={18} />
                    </button>
                    <button
                      onClick={handleDeleteChat}
                      title="Delete entire chat"
                      className="p-2.5 text-red-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition"
                    >
                      <Trash2 size={18} />
                    </button>
                    <button className="p-2.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-xl transition">
                      <Info size={18} />
                    </button>
                  </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/20">
                  {msgLoading ? (
                    <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
                  ) : (messages || []).map((msg, idx) => {
                    const uId = user?.id || user?._id;
                    const isOwn = (msg.senderId?._id || msg.senderId) === uId;
                    return (
                      <div key={msg._id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
                        <div className={`max-w-[70%] group relative`}>
                          <div className={`p-4 py-3 rounded-2xl shadow-sm text-sm font-bold leading-relaxed relative ${isOwn
                            ? 'bg-primary text-white rounded-tr-none'
                            : 'bg-white text-gray-700 border border-gray-100 rounded-tl-none'
                            }`}>
                            {msg.attachment?.url && (
                              <div className={`mb-3 p-3 rounded-xl flex items-center gap-3 border ${isOwn ? 'bg-white/10 border-white/20' : 'bg-gray-50 border-gray-100'}`}>
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isOwn ? 'bg-white/20' : 'bg-primary/10 text-primary'}`}>
                                  <File size={20} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className={`text-xs font-black truncate ${isOwn ? 'text-white' : 'text-gray-900'}`}>
                                    {msg.attachment.filename || 'Attached Document'}
                                  </p>
                                  <p className={`text-[10px] font-bold opacity-60 ${isOwn ? 'text-white' : 'text-gray-500'}`}>
                                    {msg.attachment.mimeType?.split('/')[1]?.toUpperCase() || 'FILE'}
                                  </p>
                                </div>
                                <a
                                  href={getFileUrl(msg.attachment.url)}
                                  download
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`p-2 rounded-lg transition ${isOwn ? 'hover:bg-white/20 text-white' : 'hover:bg-gray-100 text-primary'}`}
                                >
                                  <Download size={16} />
                                </a>
                              </div>
                            )}
                            {msg.content}
                            {isOwn && (
                              <button
                                onClick={() => handleDeleteMessage(msg._id)}
                                className="absolute -left-8 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all duration-200"
                                title="Delete for everyone"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                          <div className={`flex items-center gap-2 mt-1.5 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">
                              {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {isOwn && <CheckCheck size={12} className="text-primary" />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <div className="p-4 px-6 border-t border-gray-50 bg-white relative">
                  {showEmojiPicker && (
                    <div
                      ref={emojiPickerRef}
                      className="absolute bottom-24 right-20 z-50 bg-white rounded-3xl shadow-2xl border border-gray-100 p-4 grid grid-cols-6 gap-2 w-64 animate-in slide-in-from-bottom-2 duration-300"
                    >
                      {['😊', '😂', '👍', '❤️', '🙌', '🙏', '🔥', '✨', '🩺', '💊', '🏥', '🌡️', '💉', '🦷', '🧪', '📱', '🧬', '🤔'].map(emoji => (
                        <button
                          key={emoji}
                          onClick={() => addEmoji(emoji)}
                          className="text-2xl p-2 hover:bg-gray-50 rounded-xl transition"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleSendMessage} className="flex items-center gap-4">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={handleFileClick}
                      className="p-3 text-gray-400 hover:text-primary transition-colors disabled:opacity-50"
                      disabled={isUploading}
                    >
                      <Paperclip size={24} strokeWidth={2.5} />
                    </button>

                    <div className="flex-1 relative">
                      <input
                        type="text"
                        placeholder="Type a clinical message..."
                        className="w-full py-4 pl-6 pr-14 rounded-full bg-gray-50/80 border-none focus:ring-2 focus:ring-primary/20 outline-none text-sm font-bold text-gray-700 transition"
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition"
                      >
                        <Smile size={20} />
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={!messageText.trim() || sendMutation.isPending || isUploading}
                      className="w-14 h-14 bg-primary text-white rounded-full shadow-lg shadow-primary/20 hover:scale-110 active:scale-95 transition-all flex items-center justify-center disabled:opacity-50 disabled:scale-100"
                    >
                      {sendMutation.isPending || isUploading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      ) : (
                        <Send size={20} className="-mr-0.5 mt-0.5" />
                      )}
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-gray-50/10">
                <div className="w-24 h-24 bg-white rounded-[32px] flex items-center justify-center mb-8 shadow-sm border border-gray-100 animate-bounce-subtle">
                  <Users size={48} className="text-primary/20" />
                </div>
                <h3 className="text-3xl font-black text-gray-900 tracking-tight">Select a patient to begin</h3>
                <p className="text-gray-500 mt-4 max-w-sm font-bold uppercase text-[10px] tracking-widest leading-relaxed">
                  To start a new conversation, visit your **Patient Directory** or click **"Message"** on any prescription record.
                </p>

                <div className="mt-10 flex flex-col gap-4 w-full max-w-xs">
                  <Link
                    to="/doctor/patients"
                    className="flex items-center justify-center gap-2 py-4 bg-primary text-white rounded-2xl font-black hover:scale-105 transition shadow-xl shadow-primary/20"
                  >
                    <Search size={18} />
                    Browse Patients
                  </Link>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-white border border-gray-100 rounded-2xl text-left">
                      <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-2">Today's Chats</p>
                      <p className="text-2xl font-black text-gray-900">{conversations.length || 0}</p>
                    </div>
                    <div className="p-4 bg-white border border-gray-100 rounded-2xl text-left">
                      <p className="text-[10px] font-black text-green-500 uppercase tracking-widest mb-2">Active now</p>
                      <p className="text-2xl font-black text-gray-900">5</p>
                    </div>
                  </div>
                </div>

                <div className="mt-12 p-4 px-6 bg-blue-50/50 rounded-2xl border border-blue-100 inline-flex items-center gap-2 group cursor-pointer hover:bg-blue-50 transition">
                  <Info size={14} className="text-blue-500" />
                  <p className="text-[10px] font-black text-blue-700 uppercase tracking-widest">Medical Privacy Protections Active</p>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DoctorChat;
