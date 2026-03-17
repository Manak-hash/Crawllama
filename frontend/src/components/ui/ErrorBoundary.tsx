import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorInfo {
  componentStack: string;
  errorBoundary?: string;
  error?: Error;
}

interface Props {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; reset: () => void }>;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

function DefaultErrorFallback({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-lg shadow-lg border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-danger-100 dark:bg-danger-900/30 rounded-lg">
            <AlertTriangle className="w-6 h-6 text-danger-600 dark:text-danger-400" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Something went wrong
          </h1>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            An unexpected error occurred. Please try refreshing the page or contact support if the problem persists.
          </p>

          {error.message && (
            <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <p className="text-xs font-mono text-slate-700 dark:text-slate-300 break-words">
                {error.message}
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={reset}
              className="
                flex-1 flex items-center justify-center gap-2
                px-4 py-2 bg-primary-600 hover:bg-primary-700
                text-white rounded-lg transition-colors
              "
            >
              <RefreshCw className="w-4 h-4" />
              <span>Try Again</span>
            </button>
            <button
              onClick={() => window.location.href = '/'}
              className="
                flex-1 px-4 py-2
                bg-slate-200 dark:bg-slate-700
                text-slate-700 dark:text-slate-300
                hover:bg-slate-300 dark:hover:bg-slate-600
                rounded-lg transition-colors
              "
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error boundary caught:', error, errorInfo);

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, {
        componentStack: errorInfo.componentStack || '',
        errorBoundary: 'ErrorBoundary',
        error,
      });
    }

    // Log to error reporting service in production
    if (typeof window !== 'undefined' && import.meta.env.PROD) {
      // Example: Send to error reporting service
      // reportErrorToService(error, errorInfo);
    }
  }

  reset = () => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      const Fallback = this.props.fallback || DefaultErrorFallback;
      return <Fallback error={this.state.error} reset={this.reset} />;
    }

    return this.props.children;
  }
}
