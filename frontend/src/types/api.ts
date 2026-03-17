// API Response Types
export interface QueryRequest {
  query: string;
  conversation_id?: string;
  options?: QueryOptions;
}

export interface QueryOptions {
  max_results?: number;
  search_depth?: 'basic' | 'advanced';
  include_domains?: string[];
  exclude_domains?: string[];
  osint_mode?: boolean;
  use_memory?: boolean;
  model?: string;
  temperature?: number;
}

export interface QueryResponse {
  answer?: string;           // Primary response field (backend returns this)
  response?: string;         // Legacy field for backward compatibility
  response_text?: string;    // Alternative field
  conversation_id?: string;
  confidence?: number;       // Optional confidence score
  steps?: any[];            // Multi-hop reasoning steps
  search_queries?: string[]; // Search queries made
  reasoning_path?: string[]; // Reasoning path
  elapsed_time?: number;     // Processing time
  cached?: boolean;          // Whether from cache
  metadata?: ResponseMetadata;
  sources?: Source[];
}

export interface ResponseMetadata {
  confidence: number;
  steps: string[];
  search_queries?: string[];
  tokens_used?: number;
  context_length?: number;
  model_used?: string;
  processing_time?: number;
}

export interface Source {
  title: string;
  url: string;
  snippet: string;
  relevance_score?: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  metadata?: ResponseMetadata;
  sources?: Source[];
  status?: 'sending' | 'sent' | 'error';
  error?: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  created_at: string;
  updated_at: string;
}

// Memory Store Types
export interface MemoryStore {
  emails: string[];
  phones: string[];
  ips: string[];
  usernames: string[];
  domains: string[];
  crypto_addresses: Record<string, string[]>;
  notes: Record<string, string>;
  last_updated: string;
}

export type MemoryCategory =
  | 'emails'
  | 'phones'
  | 'ips'
  | 'usernames'
  | 'domains'
  | 'crypto'
  | 'notes';

export interface RememberRequest {
  category: MemoryCategory;
  value: string;
  key?: string; // For crypto and notes
}

export interface ForgetRequest {
  category: MemoryCategory;
  value: string;
  key?: string; // For crypto and notes
}

// Health & Stats Types
export interface HealthResponse {
  status: 'healthy' | 'unhealthy';
  version: string;
  uptime: number;
  timestamp: string;
}

export interface StatsResponse {
  uptime: number;
  cpu_usage: number;
  memory_usage: number;
  disk_usage: number;
  network_io: {
    bytes_sent: number;
    bytes_recv: number;
  };
  requests_total: number;
  requests_failed: number;
  avg_response_time: number;
  memory_store_stats: {
    total_entries: number;
    entries_by_category: Record<string, number>;
  };
  gpu_available: boolean;
  gpu_usage?: number;
  gpu_memory?: number;
}

// Config Types
export interface ConfigSection {
  title: string;
  description?: string;
  fields: Record<string, ConfigField>;
}

export interface ConfigField {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  value: any;
  description?: string;
  default?: any;
  required?: boolean;
  options?: string[]; // For select fields
  min?: number;
  max?: number;
}

export interface AppConfig {
  llm: ConfigSection;
  search: ConfigSection;
  rag: ConfigSection;
  osint: ConfigSection;
  memory: ConfigSection;
  security: ConfigSection;
}

// Error Types
export interface ApiError {
  detail: string;
  status: number;
  timestamp?: string;
}

// Auth Types
export interface AuthState {
  apiKey: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}
