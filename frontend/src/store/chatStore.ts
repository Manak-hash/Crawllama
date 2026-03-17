import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Conversation, QueryOptions } from '@/types/api';
import type { ApiError } from '@/types/api';
import { chatService } from '@/services/chatService';

interface ChatStore {
  // State
  conversations: Conversation[];
  activeConversationId: string | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  sendMessage: (query: string, options?: QueryOptions) => Promise<void>;
  createConversation: (name?: string) => string;
  switchConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  renameConversation: (id: string, name: string) => void;
  clearConversation: (id: string) => Promise<void>;
  updateConversationMessages: (id: string, messages: any[]) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      // Initial state
      conversations: [],
      activeConversationId: null,
      isLoading: false,
      error: null,

      // Actions
      sendMessage: async (query: string, options?: QueryOptions) => {
        let { activeConversationId } = get();

        // Create a new conversation if none exists
        if (!activeConversationId) {
          // Create conversation inline
          const newConversation: Conversation = {
            id: `conv-${Date.now()}`,
            title: query.slice(0, 50),
            messages: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };

          set((state) => ({
            conversations: [newConversation, ...state.conversations],
            activeConversationId: newConversation.id,
          }));

          activeConversationId = newConversation.id;
        }

        // Set loading state (preserve existing state)
        set({ isLoading: true, error: null });

        try {
          // Send query to API
          const response = await chatService.sendQuery(query, options);

          // Convert response to messages
          const { userMessage, assistantMessage } = chatService.responseToMessage(
            response,
            query
          );

          // Update conversation with new messages
          set((state) => ({
            conversations: state.conversations.map((conv) =>
              conv.id === activeConversationId
                ? {
                    ...conv,
                    messages: [...conv.messages, userMessage, assistantMessage],
                    updated_at: new Date().toISOString(),
                  }
                : conv
            ),
            isLoading: false,
          }));
        } catch (error: unknown) {
          const apiError = error as ApiError;
          set({
            isLoading: false,
            error: apiError.detail || 'Failed to send message',
          });
          throw error;
        }
      },

      createConversation: (name?: string) => {
        const newConversation: Conversation = {
          id: `conv-${Date.now()}`,
          title: name || 'New Conversation',
          messages: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        set((state) => ({
          conversations: [newConversation, ...state.conversations],
          activeConversationId: newConversation.id,
        }));

        return newConversation.id;
      },

      switchConversation: (id: string) => {
        set({ activeConversationId: id, error: null });
      },

      deleteConversation: (id: string) => {
        set((state) => {
          const newConversations = state.conversations.filter((c) => c.id !== id);
          const newActiveId =
            state.activeConversationId === id
              ? newConversations[0]?.id || null
              : state.activeConversationId;

          return {
            conversations: newConversations,
            activeConversationId: newActiveId,
          };
        });
      },

      renameConversation: (id: string, name: string) => {
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === id ? { ...conv, title: name } : conv
          ),
        }));
      },

      clearConversation: async (id: string) => {
        set({ isLoading: true, error: null });

        try {
          await chatService.clearSession(id);

          set((state) => ({
            conversations: state.conversations.map((conv) =>
              conv.id === id
                ? {
                    ...conv,
                    messages: [],
                    updated_at: new Date().toISOString(),
                  }
                : conv
            ),
            isLoading: false,
          }));
        } catch (error: unknown) {
          const apiError = error as ApiError;
          set({
            isLoading: false,
            error: apiError.detail || 'Failed to clear conversation',
          });
          throw error;
        }
      },

      setError: (error: string | null) => {
        set({ error });
      },

      clearError: () => {
        set({ error: null });
      },

      updateConversationMessages: (id: string, messages: any[]) => {
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === id
              ? {
                  ...conv,
                  messages,
                  updated_at: new Date().toISOString(),
                }
              : conv
          ),
        }));
      },
    }),
    {
      name: 'crawllama-chat-storage',
      partialize: (state) => ({
        conversations: state.conversations,
        activeConversationId: state.activeConversationId,
      }),
    }
  )
);
