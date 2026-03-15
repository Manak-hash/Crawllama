import { useChatStore } from '@/store/chatStore';
import type { QueryOptions } from '@/types/api';

export function useChat() {
  const {
    conversations,
    activeConversationId,
    activeConversation,
    messages,
    isLoading,
    error,
    sendMessage,
    createConversation,
    switchConversation,
    deleteConversation,
    renameConversation,
    clearConversation,
    setError,
    clearError,
  } = useChatStore();

  const sendQuery = async (query: string, options?: QueryOptions) => {
    try {
      await sendMessage(query, options);
    } catch (err) {
      // Error is already handled in the store
      throw err;
    }
  };

  const startNewConversation = (name?: string) => {
    const id = createConversation(name);
    return id;
  };

  const hasConversations = conversations.length > 0;

  return {
    // Data
    conversations,
    activeConversationId,
    activeConversation,
    messages,
    hasConversations,

    // State
    isLoading,
    error,

    // Actions
    sendQuery,
    startNewConversation,
    switchConversation,
    deleteConversation,
    renameConversation,
    clearConversation,
    setError,
    clearError,
  };
}
