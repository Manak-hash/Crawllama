import { apiClient } from './api';
import type { HealthResponse, StatsResponse } from '@/types/api';

export class HealthService {
  /**
   * Check API health status
   */
  async getHealth(): Promise<HealthResponse> {
    return apiClient.get<HealthResponse>('/health');
  }

  /**
   * Get system statistics
   */
  async getStats(): Promise<StatsResponse> {
    const response = await apiClient.get<any>('/stats');

    // Transform backend response to match frontend expected format
    return {
      uptime: response.uptime || 0,
      cpu_usage: response.resource_stats?.system?.cpu_percent || 0,
      memory_usage: response.resource_stats?.system?.memory_percent || 0,
      disk_usage: response.resource_stats?.system?.disk_percent || 0,
      network_io: {
        bytes_sent: 0,
        bytes_recv: 0,
      },
      requests_total: 0,
      requests_failed: 0,
      avg_response_time: 0,
      memory_store_stats: {
        total_entries: response.agent_stats?.cache?.memory_entries || 0,
        entries_by_category: {},
      },
      gpu_available: false,
      gpu_usage: undefined,
      gpu_memory: undefined,
    };
  }

  /**
   * Validate API key by checking stats endpoint (requires authentication)
   */
  async validateApiKey(apiKey: string): Promise<boolean> {
    // Store the original key to restore if validation fails
    const originalKey = localStorage.getItem('crawllama_api_key');

    try {
      // Set the new API key
      localStorage.setItem('crawllama_api_key', apiKey);

      // Try to fetch stats (requires authentication)
      await this.getStats();

      // If successful, the key is valid - keep it
      return true;
    } catch (error) {
      // Validation failed - remove invalid key and restore original
      localStorage.removeItem('crawllama_api_key');
      if (originalKey) {
        localStorage.setItem('crawllama_api_key', originalKey);
      }
      return false;
    }
  }

  /**
   * Format uptime to human-readable string
   */
  formatUptime(seconds: number): string {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    const parts = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);

    return parts.join(' ');
  }

  /**
   * Format bytes to human-readable string
   */
  formatBytes(bytes: number): string {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }
}

export const healthService = new HealthService();
