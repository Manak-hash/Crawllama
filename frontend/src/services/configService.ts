import { apiClient } from './api';
import type { AppConfig } from '@/types/api';

// Backend config format (flat structure)
interface BackendConfigValue {
  provider?: string;
  base_url?: string;
  model?: string;
  temperature?: number;
  max_tokens?: number;
  context_window?: number;
  stream?: boolean;
  timeout?: number;
  max_requests_per_minute?: number;
  max_results?: number;
  session_max_results?: number;
  context_max_results?: number;
  max_snippet_chars?: number;
  region?: string;
  ranking_profile?: string;
  fallback_providers?: string[];
  enabled?: boolean;
  embedding_model?: string;
  chunk_size?: number;
  chunk_overlap?: number;
  top_k?: number;
  ttl_hours?: number;
  max_size_mb?: number;
  storage?: string;
  clear_on_startup?: boolean;
  [key: string]: any;
}

interface BackendConfig {
  llm: BackendConfigValue;
  search: BackendConfigValue;
  rag: BackendConfigValue;
  osint?: BackendConfigValue;
  memory?: BackendConfigValue;
  security?: BackendConfigValue;
  cache?: BackendConfigValue;
  plugins?: BackendConfigValue;
}

export class ConfigService {
  private configCache: AppConfig | null = null;
  private LOCAL_STORAGE_KEY = 'crawllama-settings';

  /**
   * Transform backend config to frontend format
   */
  private transformConfig(backendConfig: BackendConfig): AppConfig {
    return {
      llm: {
        title: 'LLM Configuration',
        description: 'Language model settings and parameters',
        fields: this.objectToFields(backendConfig.llm, {
          provider: { type: 'string', description: 'LLM provider (e.g., ollama, openai)' },
          base_url: { type: 'string', description: 'Base URL for the LLM API' },
          model: { type: 'string', description: 'Model name to use' },
          temperature: { type: 'number', description: 'Response randomness (0.0 - 1.0)', min: 0, max: 1 },
          max_tokens: { type: 'number', description: 'Maximum tokens in response', min: 1 },
          context_window: { type: 'number', description: 'Context window size', min: 0 },
          stream: { type: 'boolean', description: 'Enable streaming responses' },
          timeout: { type: 'number', description: 'Request timeout in seconds', min: 1 },
          max_requests_per_minute: { type: 'number', description: 'Rate limit', min: 1 },
        }),
      },
      search: {
        title: 'Search Configuration',
        description: 'Web search and information retrieval settings',
        fields: this.objectToFields(backendConfig.search, {
          provider: { type: 'string', description: 'Search provider (e.g., duckduckgo, brave)' },
          max_results: { type: 'number', description: 'Maximum results per search', min: 1 },
          session_max_results: { type: 'number', description: 'Max results per session', min: 1 },
          context_max_results: { type: 'number', description: 'Max results for context', min: 1 },
          max_snippet_chars: { type: 'number', description: 'Maximum snippet length', min: 1 },
          region: { type: 'string', description: 'Search region (e.g., de-de, us-en)' },
          ranking_profile: { type: 'string', description: 'Result ranking strategy' },
          fallback_providers: { type: 'array', description: 'Fallback search providers' },
        }),
      },
      rag: {
        title: 'RAG Configuration',
        description: 'Retrieval-Augmented Generation settings',
        fields: this.objectToFields(backendConfig.rag, {
          enabled: { type: 'boolean', description: 'Enable RAG functionality' },
          embedding_model: { type: 'string', description: 'Embedding model name' },
          chunk_size: { type: 'number', description: 'Document chunk size', min: 1 },
          chunk_overlap: { type: 'number', description: 'Chunk overlap size', min: 0 },
          top_k: { type: 'number', description: 'Number of chunks to retrieve', min: 1 },
        }),
      },
      osint: {
        title: 'OSINT Configuration',
        description: 'Open Source Intelligence settings',
        fields: backendConfig.osint ? this.objectToFields(backendConfig.osint, {}) : {},
      },
      memory: {
        title: 'Memory Configuration',
        description: 'Memory store settings',
        fields: backendConfig.memory ? this.objectToFields(backendConfig.memory, {}) : {},
      },
      security: {
        title: 'Security Configuration',
        description: 'Security and access control settings',
        fields: backendConfig.security ? this.objectToFields(backendConfig.security, {}) : {},
      },
    };
  }


  /**
   * Convert backend object to frontend fields format
   */
  private objectToFields(
    obj: BackendConfigValue,
    fieldDefinitions: Record<string, { type: string; description?: string; min?: number; max?: number }>
  ) {
    const fields: Record<string, any> = {};

    for (const [key, value] of Object.entries(obj)) {
      const definition = fieldDefinitions[key];

      if (definition) {
        fields[key] = {
          type: definition.type,
          value: value,
          description: definition.description,
          min: definition.min,
          max: definition.max,
        };
      } else {
        // Auto-detect type if not in definitions
        let detectedType = 'string';
        if (typeof value === 'boolean') detectedType = 'boolean';
        else if (typeof value === 'number') detectedType = 'number';
        else if (Array.isArray(value)) detectedType = 'array';

        fields[key] = {
          type: detectedType,
          value: value,
        };
      }
    }

    return fields;
  }

  /**
   * Get current configuration
   */
  async getConfig(): Promise<AppConfig> {
    if (this.configCache) {
      return this.configCache;
    }

    try {
      const response = await apiClient.get<{ status: string; data: BackendConfig }>('/config');
      const transformed = this.transformConfig(response.data);

      // Merge with localStorage settings if available
      try {
        const localSettings = localStorage.getItem(this.LOCAL_STORAGE_KEY);
        if (localSettings) {
          const parsed = JSON.parse(localSettings) as AppConfig;
          // Merge local settings over backend config
          this.configCache = this.mergeConfigs(transformed, parsed);
        } else {
          this.configCache = transformed;
        }
      } catch (e) {
        console.warn('[ConfigService] Failed to load local settings:', e);
        this.configCache = transformed;
      }

      return this.configCache;
    } catch (error: any) {
      console.error('[ConfigService] Failed to load config:', error);
      throw error;
    }
  }

  /**
   * Update configuration (NOT SUPPORTED BY BACKEND)
   */
  async updateConfig(updates: Partial<AppConfig>): Promise<{ message: string }> {
    // Backend doesn't support config updates via API
    // Save to localStorage for persistence
    console.warn('[ConfigService] Config update not supported by backend API');

    // Merge updates with cache
    this.configCache = { ...this.configCache, ...updates } as AppConfig;

    // Save to localStorage
    try {
      localStorage.setItem(this.LOCAL_STORAGE_KEY, JSON.stringify(this.configCache));
    } catch (e) {
      console.warn('[ConfigService] Failed to save to localStorage:', e);
    }

    return { message: 'Config saved locally (backend API does not support updates)' };
  }

  /**
   * Reset configuration to defaults
   */
  async resetConfig(): Promise<{ message: string }> {
    try {
      const result = await apiClient.post<{ message: string }>('/config/reset');
      this.configCache = null;
      return result;
    } catch (error: any) {
      console.error('[ConfigService] Failed to reset config:', error);
      throw error;
    }
  }

  /**
   * Clear configuration cache
   */
  clearCache(): void {
    this.configCache = null;
  }

  /**
   * Merge local settings into backend config
   */
  private mergeConfigs(backendConfig: AppConfig, localConfig: Partial<AppConfig>): AppConfig {
    const merged = { ...backendConfig };

    for (const sectionKey of Object.keys(localConfig) as Array<keyof AppConfig>) {
      const localSection = localConfig[sectionKey];
      if (localSection && localSection.fields) {
        if (!merged[sectionKey]) {
          merged[sectionKey] = localSection;
        } else {
          // Merge field values
          for (const [fieldKey, field] of Object.entries(localSection.fields)) {
            if (merged[sectionKey].fields[fieldKey]) {
              merged[sectionKey].fields[fieldKey].value = field.value;
            }
          }
        }
      }
    }

    return merged;
  }
}

export const configService = new ConfigService();
