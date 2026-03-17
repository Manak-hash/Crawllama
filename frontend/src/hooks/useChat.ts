import { useChatStore } from '@/store/chatStore';
import type { QueryOptions } from '@/types/api';
import type { Conversation, Message } from '@/types/api';
import { configService } from '@/services/configService';

export function useChat() {
  const {
    conversations,
    activeConversationId,
    isLoading,
    error,
    sendMessage,
    createConversation,
    switchConversation,
    deleteConversation,
    renameConversation,
    clearConversation,
    updateConversationMessages,
    setError,
    clearError,
  } = useChatStore();

  // Computed values (can't use getters in Zustand with persist)
  const activeConversation: Conversation | null =
    conversations.find((c) => c.id === activeConversationId) || null;

  const messages: Message[] = activeConversation?.messages || [];

  const sendQuery = async (query: string, options?: QueryOptions) => {
    try {
      // Get settings from config service
      const config = await configService.getConfig();

      // Merge settings with query options
      const mergedOptions: QueryOptions = {
        ...options,
        model: config.llm.fields.model?.value,
        temperature: config.llm.fields.temperature?.value,
      };

      console.log('[useChat] Sending with options:', mergedOptions);

      await sendMessage(query, mergedOptions);
    } catch (err) {
      // Error is already handled in the store
      throw err;
    }
  };

  const retryMessage = async (messageId: string) => {
    const message = messages.find((m) => m.id === messageId);
    if (!message || message.role !== 'user') return;

    // Find the user message and any assistant responses that followed
    const messageIndex = messages.findIndex((m) => m.id === messageId);
    if (messageIndex === -1) return;

    // Remove all messages after the user message (including failed responses)
    const messagesToKeep = messages.slice(0, messageIndex + 1);

    // Update conversation to remove failed messages
    updateConversationMessages(activeConversationId!, messagesToKeep);

    // Resend original query
    await sendQuery(message.content, message.metadata as any);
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
    retryMessage,
    startNewConversation,
    switchConversation,
    deleteConversation,
    renameConversation,
    clearConversation,
    setError,
    clearError,
  };
}
