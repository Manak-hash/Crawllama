/**
 * OSINT operator suggestions for the message composer
 */
export const OSINT_OPERATORS = [
  { prefix: 'site:', description: 'Search specific website' },
  { prefix: 'site:.gov', description: 'Search government websites' },
  { prefix: 'site:.edu', description: 'Search educational institutions' },
  { prefix: 'filetype:pdf', description: 'Search PDF files' },
  { prefix: 'filetype:xls', description: 'Search Excel files' },
  { prefix: 'filetype:doc', description: 'Search Word documents' },
  { prefix: 'filetype:txt', description: 'Search text files' },
  { prefix: 'inurl:', description: 'Search specific URL pattern' },
  { prefix: 'intitle:', description: 'Search specific title' },
  { prefix: 'intext:', description: 'Search specific content' },
  { prefix: 'email:', description: 'Search email addresses' },
  { prefix: 'phone:', description: 'Search phone numbers' },
  { prefix: 'ip:', description: 'Search IP addresses' },
  { prefix: 'username:', description: 'Search usernames' },
  { prefix: 'domain:', description: 'Search domain information' },
  { prefix: 'crypto:', description: 'Search crypto addresses' },
];

/**
 * Memory categories with display names
 */
export const MEMORY_CATEGORIES = [
  { value: 'emails', label: 'Email Addresses', icon: '📧' },
  { value: 'phones', label: 'Phone Numbers', icon: '📱' },
  { value: 'ips', label: 'IP Addresses', icon: '🌐' },
  { value: 'usernames', label: 'Usernames', icon: '👤' },
  { value: 'domains', label: 'Domains', icon: '🔗' },
  { value: 'crypto', label: 'Crypto Addresses', icon: '₿' },
  { value: 'notes', label: 'Notes', icon: '📝' },
] as const;

/**
 * Config section display order
 */
export const CONFIG_SECTION_ORDER = [
  'llm',
  'search',
  'rag',
  'osint',
  'memory',
  'security',
] as const;

/**
 * Keyboard shortcuts
 */
export const KEYBOARD_SHORTCUTS = [
  { key: 'k', ctrlKey: true, description: 'Focus search' },
  { key: 'n', ctrlKey: true, description: 'New conversation' },
  { key: 'b', ctrlKey: true, description: 'Toggle sidebar' },
  { key: '?', description: 'Show keyboard shortcuts' },
  { key: 'Enter', ctrlKey: true, description: 'Send message' },
] as const;

/**
 * Animation durations
 */
export const ANIMATION_DURATION = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;

/**
 * Breakpoints (matching Tailwind)
 */
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

/**
 * Max message length before truncating
 */
export const MAX_MESSAGE_LENGTH = 50000;

/**
 * Max conversation title length
 */
export const MAX_TITLE_LENGTH = 50;

/**
 * Export formats
 */
export const EXPORT_FORMATS = ['json', 'csv', 'txt'] as const;

/**
 * Default polling interval for health stats (ms)
 */
export const DEFAULT_POLLING_INTERVAL = 5000;

/**
 * Storage keys
 */
export const STORAGE_KEYS = {
  API_KEY: 'crawllama_api_key',
  THEME: 'crawllama-theme',
  SIDEBAR_COLLAPSED: 'crawllama-sidebar-collapsed',
  POLLING_ENABLED: 'crawllama-polling-enabled',
} as const;
