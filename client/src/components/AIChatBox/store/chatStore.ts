import { create } from 'zustand';
import { Message, Conversation } from '../types';

interface ChatState {
  // 数据
  conversations: Conversation[];
  currentConversationId: string | null;
  messages: Message[];

  // UI 状态
  isLoading: boolean;
  error: string | null;
  inputValue: string;
  isMinimized: boolean;

  // Actions
  setCurrentConversation: (id: string) => void;
  addMessage: (message: Message) => void;
  updateMessage: (id: string, updates: Partial<Message>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setInputValue: (value: string) => void;
  clearMessages: () => void;
  setMinimized: (minimized: boolean) => void;
  setConversations: (conversations: Conversation[]) => void;

  // Selectors
  getCurrentConversation: () => Conversation | null;
  getMessages: () => Message[];
}

export const useChatStore = create<ChatState>((set: any, get: any) => ({
  conversations: [],
  currentConversationId: null,
  messages: [],
  isLoading: false,
  error: null,
  inputValue: '',
  isMinimized: false,

  setCurrentConversation: (id: string) => set({ currentConversationId: id }),
  addMessage: (message: Message) =>
    set((state: ChatState) => ({
      messages: [...state.messages, message],
    })),
  updateMessage: (id: string, updates: Partial<Message>) =>
    set((state: ChatState) => ({
      messages: state.messages.map((m: Message) =>
        m.id === id ? { ...m, ...updates } : m
      ),
    })),
  setLoading: (loading: boolean) => set({ isLoading: loading }),
  setError: (error: string | null) => set({ error }),
  setInputValue: (value: string) => set({ inputValue: value }),
  clearMessages: () => set({ messages: [], currentConversationId: null }),
  setMinimized: (minimized: boolean) => set({ isMinimized: minimized }),
  setConversations: (conversations: Conversation[]) => set({ conversations }),

  getCurrentConversation: () => {
    const state = get();
    return (
      state.conversations.find((c: Conversation) => c.id === state.currentConversationId) ||
      null
    );
  },
  getMessages: (): Message[] => get().messages,
}));
