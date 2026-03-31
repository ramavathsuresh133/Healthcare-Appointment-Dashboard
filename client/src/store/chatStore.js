import { create } from 'zustand';

export const useChatStore = create((set) => ({
  conversations: [],
  currentConversation: null,
  messages: [],
  typingUsers: {},

  setConversations: (conversations) => {
    set({ conversations });
  },

  setCurrentConversation: (conversation) => {
    set({
      currentConversation: conversation,
      messages: [],
    });
  },

  addMessage: (message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  markMessageAsRead: (messageId) => {
    set((state) => ({
      messages: state.messages.map((msg) =>
        msg._id === messageId ? { ...msg, isRead: true } : msg
      ),
    }));
  },

  setTypingUser: (userId, isTyping) => {
    set((state) => ({
      typingUsers: isTyping
        ? { ...state.typingUsers, [userId]: true }
        : { ...state.typingUsers, [userId]: undefined },
    }));
  },

  clearChat: () => {
    set({
      currentConversation: null,
      messages: [],
    });
  },
}));
