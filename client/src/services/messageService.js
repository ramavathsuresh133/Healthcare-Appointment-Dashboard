import api from './apiClient';

export const messageService = {
  getConversations: () => api.get('/messages/conversations'),
  getOrCreateConversation: (participantId) =>
    api.post('/messages/conversation', { participantId }),
  getMessages: (conversationId) =>
    api.get(`/messages/conversation/${conversationId}`),
  sendMessage: (data) => api.post('/messages', data),
  markAsRead: (conversationId) =>
    api.put('/messages/mark-read', { conversationId }),
  uploadFile: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/messages/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteMessage: (messageId) => api.delete(`/messages/${messageId}`),
  deleteConversation: (conversationId) =>
    api.delete(`/messages/conversation/${conversationId}`),
};
