import { create } from "zustand";

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
  status: string;
}

export interface Conversation {
  id: string;
  type: string;
  title: string | null;
  members: any[];
  last_message: any | null;
  unread_count: number;
}

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Message[];
  typingUsers: string[];
  setConversations: (convs: Conversation[]) => void;
  setActiveConversation: (id: string | null) => void;
  setMessages: (msgs: Message[]) => void;
  addMessage: (msg: Message) => void;
  setTyping: (userId: string, isTyping: boolean) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  conversations: [],
  activeConversationId: null,
  messages: [],
  typingUsers: [],
  setConversations: (conversations) => set({ conversations }),
  setActiveConversation: (activeConversationId) => set({ activeConversationId }),
  setMessages: (messages) => set({ messages }),
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  setTyping: (userId, isTyping) => set((state) => ({
    typingUsers: isTyping 
      ? [...new Set([...state.typingUsers, userId])]
      : state.typingUsers.filter((id) => id !== userId)
  })),
}));