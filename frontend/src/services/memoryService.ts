import { apiClient } from './api';
import type {
  MemoryStore,
  RememberRequest,
  ForgetRequest,
  MemoryCategory,
} from '@/types/api';

export class MemoryService {
  /**
   * Get all memory store data
   * Transforms backend response (array of objects) to frontend format (array of strings)
   */
  async getMemory(): Promise<MemoryStore> {
    const response = await apiClient.get<{
      status: string;
      data: {
        emails: Array<{ value: string }>;
        phones: Array<{ value: string }>;
        ips: Array<{ value: string }>;
        usernames: Array<{ value: string }>;
        domains: Array<{ value: string }>;
        notes: Array<any>;
        created_at: string;
        last_updated: string;
      };
    }>('/memory');

    // Transform backend data to frontend format
    return {
      emails: response.data.emails.map(e => e.value),
      phones: response.data.phones.map(p => p.value),
      ips: response.data.ips.map(i => i.value),
      usernames: response.data.usernames.map(u => u.value),
      domains: response.data.domains.map(d => d.value),
      crypto_addresses: {},
      notes: {},
      last_updated: response.data.last_updated,
    };
  }

  /**
   * Recall specific category from memory
   */
  async recall(category: MemoryCategory): Promise<string[] | Record<string, string[]>> {
    return apiClient.get(`/memory/recall/${category}`);
  }

  /**
   * Store new data in memory
   */
  async remember(category: MemoryCategory, value: string, key?: string): Promise<{ message: string }> {
    const payload: RememberRequest = {
      category,
      value,
      key,
    };
    return apiClient.post('/memory/remember', payload);
  }

  /**
   * Remove data from memory
   */
  async forget(category: MemoryCategory, value: string, key?: string): Promise<{ message: string }> {
    const payload: ForgetRequest = {
      category,
      value,
      key,
    };
    return apiClient.delete('/memory/forget', payload);
  }

  /**
   * Clear all memory
   */
  async clearMemory(): Promise<{ message: string }> {
    return apiClient.delete('/memory/clear');
  }

  /**
   * Export memory data as JSON
   */
  async exportMemory(): Promise<string> {
    const memory = await this.getMemory();
    return JSON.stringify(memory, null, 2);
  }

  /**
   * Get memory quota usage
   */
  async getMemoryStats(): Promise<{ total_entries: number; entries_by_category: Record<string, number> }> {
    const memory = await this.getMemory();
    const entriesByCategory: Record<string, number> = {
      emails: memory.emails.length,
      phones: memory.phones.length,
      ips: memory.ips.length,
      usernames: memory.usernames.length,
      domains: memory.domains.length,
      crypto: Object.keys(memory.crypto_addresses).length,
      notes: Object.keys(memory.notes).length,
    };

    return {
      total_entries: Object.values(entriesByCategory).reduce((a, b) => a + b, 0),
      entries_by_category: entriesByCategory,
    };
  }
}

export const memoryService = new MemoryService();
