import { useState, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import type { Message } from '@/types/api';

interface MessageSearchProps {
  messages: Message[];
  onResultClick?: (messageId: string) => void;
}

export function MessageSearch({ messages, onResultClick }: MessageSearchProps) {
  const [query, setQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const filtered = useMemo(() => {
    if (!query.trim()) return [];
    const searchLower = query.toLowerCase();

    return messages.filter((msg) => {
      const contentMatch = msg.content.toLowerCase().includes(searchLower);
      const roleMatch = msg.role.toLowerCase().includes(searchLower);
      return contentMatch || roleMatch;
    });
  }, [messages, query]);

  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text;

    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) =>
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-200 dark:bg-yellow-900/30 text-slate-900 dark:text-slate-100 rounded px-0.5">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
        aria-label="Search messages"
      >
        <Search className="w-5 h-5 text-slate-600 dark:text-slate-400" />
      </button>
    );
  }

  return (
    <div className="absolute top-16 left-4 right-4 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-300 dark:border-slate-600 z-10">
      {/* Search input */}
      <div className="flex items-center gap-2 p-3 border-b border-slate-200 dark:border-slate-700">
        <Search className="w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search messages..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 bg-transparent border-none outline-none text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400"
          autoFocus
        />
        <button
          onClick={() => {
            setIsExpanded(false);
            setQuery('');
          }}
          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"
        >
          <X className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      {/* Search results */}
      {query && (
        <div className="max-h-96 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-4 text-center text-sm text-slate-500 dark:text-slate-400">
              No messages found matching "{query}"
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-700">
              {filtered.map((msg) => (
                <button
                  key={msg.id}
                  onClick={() => {
                    onResultClick?.(msg.id);
                    setIsExpanded(false);
                    setQuery('');
                  }}
                  className="w-full p-3 text-left hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">
                      {msg.role}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(msg.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2">
                    {highlightText(msg.content, query)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
