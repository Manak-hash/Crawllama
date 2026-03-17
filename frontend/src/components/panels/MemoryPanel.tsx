import { useState, useEffect } from 'react';
import { Plus, Trash2, Download, RefreshCw } from 'lucide-react';
import { memoryService } from '@/services/memoryService';
import { MEMORY_CATEGORIES } from '@/utils/constants';
import type { MemoryStore, MemoryCategory } from '@/types/api';
import { isValidEmail, isValidPhone, isValidIP, isValidDomain } from '@/utils/format';

export function MemoryPanel() {
  const [memory, setMemory] = useState<MemoryStore | null>(null);
  const [activeTab, setActiveTab] = useState<MemoryCategory>('emails');
  const [isLoading, setIsLoading] = useState(false);
  const [newEntry, setNewEntry] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMemory();
  }, []);

  const loadMemory = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await memoryService.getMemory();
      setMemory(data);
    } catch (err: any) {
      setError(err.detail || 'Failed to load memory');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddEntry = async () => {
    if (!newEntry.trim()) return;

    // Validate based on category
    let isValid = true;
    switch (activeTab) {
      case 'emails':
        isValid = isValidEmail(newEntry);
        break;
      case 'phones':
        isValid = isValidPhone(newEntry);
        break;
      case 'ips':
        isValid = isValidIP(newEntry);
        break;
      case 'domains':
        isValid = isValidDomain(newEntry);
        break;
      default:
        isValid = newEntry.trim().length > 0;
    }

    if (!isValid) {
      setError(`Invalid ${activeTab} format`);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      await memoryService.remember(activeTab, newEntry);
      setNewEntry('');
      await loadMemory();
    } catch (err: any) {
      setError(err.detail || 'Failed to add entry');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteEntry = async (value: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await memoryService.forget(activeTab, value);
      await loadMemory();
    } catch (err: any) {
      setError(err.detail || 'Failed to delete entry');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const data = await memoryService.exportMemory();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `crawllama-memory-${new Date().toISOString()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.detail || 'Failed to export memory');
    }
  };

  const getEntries = (): string[] => {
    if (!memory) return [];

    switch (activeTab) {
      case 'emails':
        return memory.emails;
      case 'phones':
        return memory.phones;
      case 'ips':
        return memory.ips;
      case 'usernames':
        return memory.usernames;
      case 'domains':
        return memory.domains;
      default:
        return [];
    }
  };

  const categoryInfo = MEMORY_CATEGORIES.find((c) => c.value === activeTab);

  return (
    <div className="flex flex-col h-full p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Memory Store
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={loadMemory}
            disabled={isLoading}
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
            aria-label="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleExport}
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
            aria-label="Export"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {MEMORY_CATEGORIES.map((category) => (
          <button
            key={category.value}
            onClick={() => {
              setActiveTab(category.value as MemoryCategory);
              setNewEntry('');
              setError(null);
            }}
            className={`
              flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium
              whitespace-nowrap transition-colors
              ${
                activeTab === category.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }
            `}
          >
            <span>{category.icon}</span>
            <span>{category.label}</span>
          </button>
        ))}
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-4 p-3 bg-danger-100 dark:bg-danger-900/30 border border-danger-400 dark:border-danger-500/50 text-slate-900 dark:text-danger-200 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Add new entry */}
      <div className="mb-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={newEntry}
            onChange={(e) => setNewEntry(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddEntry();
            }}
            placeholder={`Add new ${categoryInfo?.label.toLowerCase()}...`}
            className="
              flex-1 px-3 py-2
              bg-slate-50 dark:bg-slate-900
              border border-slate-300 dark:border-slate-600
              rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500
              text-slate-900 dark:text-slate-100
              placeholder-slate-400 dark:placeholder-slate-500
            "
          />
          <button
            onClick={handleAddEntry}
            disabled={!newEntry.trim() || isLoading}
            className="
              p-2 bg-primary-600 hover:bg-primary-700
              text-white rounded-lg
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors
            "
            aria-label="Add entry"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Entries list */}
      <div className="flex-1 overflow-y-auto">
        {!memory || getEntries().length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400 text-sm">
            No {categoryInfo?.label.toLowerCase()} yet
          </div>
        ) : (
          <div className="space-y-2">
            {getEntries().map((entry, index) => (
              <div
                key={index}
                className="
                  flex items-center justify-between
                  p-3 bg-slate-50 dark:bg-slate-900
                  border border-slate-200 dark:border-slate-700
                  rounded-lg
                "
              >
                <span className="text-sm text-slate-900 dark:text-slate-100 truncate flex-1">
                  {entry}
                </span>
                <button
                  onClick={() => handleDeleteEntry(entry)}
                  className="ml-2 p-1 text-danger-600 hover:bg-danger-100 dark:hover:bg-danger-900/20 rounded transition-colors"
                  aria-label="Delete entry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
