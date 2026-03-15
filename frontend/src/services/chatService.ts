import { apiClient } from './api';
import type { QueryRequest, QueryResponse, Message } from '@/types/api';

export class ChatService {
  /**
   * Send a query to the CrawlLama API
   */
  async sendQuery(query: string, options?: QueryRequest['options']): Promise<QueryResponse> {
    const payload: QueryRequest = {
      query,
      options,
    };

    return apiClient.post<QueryResponse>('/query', payload);
  }

  /**
   * Clear the current conversation session
   */
  async clearSession(conversationId?: string): Promise<{ message: string }> {
    return apiClient.post('/session/clear', { conversation_id: conversationId });
  }

  /**
   * Convert API response to a message
   */
  responseToMessage(response: QueryResponse, userQuery: string): {
    userMessage: Message;
    assistantMessage: Message;
  } {
    const timestamp = new Date().toISOString();

    const userMessage: Message = {
      id: `user-${timestamp}`,
      role: 'user',
      content: userQuery,
      timestamp,
    };

    const assistantMessage: Message = {
      id: `assistant-${timestamp}`,
      role: 'assistant',
      content: response.response,
      timestamp,
      metadata: response.metadata,
      sources: response.sources,
    };

    return { userMessage, assistantMessage };
  }
}

export const chatService = new ChatService();
