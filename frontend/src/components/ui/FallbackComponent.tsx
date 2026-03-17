import { Loader2 } from 'lucide-react';

interface FallbackComponentProps {
  type?: 'loading' | 'error' | 'empty';
  message?: string;
}

export function FallbackComponent({
  type = 'loading',
  message,
}: FallbackComponentProps) {
  if (type === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center p-8 h-full">
        <Loader2 className="w-8 h-8 text-primary-600 dark:text-primary-400 animate-spin" />
        {message && (
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">{message}</p>
        )}
      </div>
    );
  }

  if (type === 'error') {
    return (
      <div className="flex flex-col items-center justify-center p-8 h-full">
        <div className="w-12 h-12 rounded-full bg-danger-100 dark:bg-danger-900/30 flex items-center justify-center mb-4">
          <svg
            className="w-6 h-6 text-danger-600 dark:text-danger-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <p className="text-sm text-slate-900 dark:text-slate-100 font-medium">
          {message || 'Something went wrong'}
        </p>
      </div>
    );
  }

  if (type === 'empty') {
    return (
      <div className="flex flex-col items-center justify-center p-8 h-full">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {message || 'No data available'}
        </p>
      </div>
    );
  }

  return null;
}
