import { apiClient } from './api';
import type { AppConfig } from '@/types/api';

export class ConfigService {
  private configCache: AppConfig | null = null;

  /**
   * Get current configuration
   */
  async getConfig(): Promise<AppConfig> {
    if (this.configCache) {
      return this.configCache;
    }

    const response = await apiClient.get<any>('/config');
    this.configCache = response as AppConfig;
    return this.configCache;
  }

  /**
   * Update configuration
   */
  async updateConfig(updates: Partial<AppConfig>): Promise<{ message: string }> {
    const result = await apiClient.put<{ message: string }>('/config', updates);
    // Clear cache after update
    this.configCache = null;
    return result;
  }

  /**
   * Reset configuration to defaults
   */
  async resetConfig(): Promise<{ message: string }> {
    const result = await apiClient.post<{ message: string }>('/config/reset');
    this.configCache = null;
    return result;
  }

  /**
   * Clear configuration cache
   */
  clearCache(): void {
    this.configCache = null;
  }

  /**
   * Validate config field value
   */
  validateFieldValue(type: string, value: any): { valid: boolean; error?: string } {
    switch (type) {
      case 'string':
        if (typeof value !== 'string') {
          return { valid: false, error: 'Must be a string' };
        }
        break;

      case 'number':
        if (typeof value !== 'number' || isNaN(value)) {
          return { valid: false, error: 'Must be a number' };
        }
        break;

      case 'boolean':
        if (typeof value !== 'boolean') {
          return { valid: false, error: 'Must be a boolean' };
        }
        break;

      case 'array':
        if (!Array.isArray(value)) {
          return { valid: false, error: 'Must be an array' };
        }
        break;

      case 'object':
        if (typeof value !== 'object' || value === null || Array.isArray(value)) {
          return { valid: false, error: 'Must be an object' };
        }
        break;

      default:
        return { valid: false, error: `Unknown field type: ${type}` };
    }

    return { valid: true };
  }
}

export const configService = new ConfigService();
