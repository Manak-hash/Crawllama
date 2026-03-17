import { useState } from 'react';
import { Key, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const { login, isLoading, error } = useAuth();
  const [apiKey, setApiKey] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!apiKey.trim()) return;

    const success = await login(apiKey);
    if (success) {
      onClose();
      setApiKey('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      {/* Modal */}
      <div
        className="
          bg-white dark:bg-slate-800
          rounded-xl shadow-2xl
          w-full max-w-md sm:max-w-lg p-6 sm:p-8
        "
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <img src="/logo.ico" alt="CrawlLama" className="w-12 h-12" />
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Welcome to CrawlLama
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Enter your API key to continue
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="apiKey"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2"
            >
              API Key
            </label>
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key"
              className="
                w-full px-4 py-3
                bg-slate-50 dark:bg-slate-900
                border border-slate-300 dark:border-slate-600
                rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500
                text-slate-900 dark:text-slate-100
                placeholder-slate-400 dark:placeholder-slate-500
              "
              autoFocus
            />
          </div>

          {/* Remember me */}
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="
                w-4 h-4 rounded
                border-slate-300 dark:border-slate-600
                text-primary-600 focus:ring-primary-500
              "
            />
            <span className="ml-2 text-sm text-slate-700 dark:text-slate-300">
              Remember me
            </span>
          </label>

          {/* Error message */}
          {error && (
            <div className="p-3 bg-danger-100 dark:bg-danger-900/30 border border-danger-400 dark:border-danger-500/50 text-slate-900 dark:text-danger-200 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={!apiKey.trim() || isLoading}
            className="
              w-full px-4 py-3
              bg-primary-600 hover:bg-primary-700
              text-white font-medium rounded-lg
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors
              flex items-center justify-center gap-2
            "
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <Key className="w-5 h-5" />
                Continue
              </>
            )}
          </button>
        </form>

        {/* Help text */}
        <div className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          <p>Don't have an API key? Check your CrawlLama configuration.</p>
        </div>
      </div>
    </div>
  );
}
