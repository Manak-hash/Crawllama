import { useHealth } from '@/contexts/HealthContext';
import { formatNumber, formatPercentage } from '@/utils/format';
import { healthService } from '@/services/healthService';

export function StatusBar() {
  const { stats, isOnline } = useHealth();

  if (!stats) {
    return null;
  }

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 bg-slate-100 dark:bg-slate-900/50 backdrop-blur-sm border-t border-slate-200 dark:border-slate-800 font-mono text-xs">
      {/* Left side - Connection status */}
      <div className="flex items-center gap-2 sm:gap-3 md:gap-4 w-full sm:w-auto overflow-x-auto">
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full status-online ${
              isOnline
                ? 'bg-success-500'
                : 'bg-danger-500'
            }`}
          />
          <span className={`text-xs sm:text-sm font-medium ${
            isOnline ? 'text-success-700 dark:text-success-400' : 'text-danger-700 dark:text-danger-400'
          } hidden xs:inline`}>
            {isOnline ? 'ONLINE' : 'OFFLINE'}
          </span>
        </div>

        {stats.uptime && (
          <span className="text-slate-600 dark:text-slate-400 text-xs whitespace-nowrap hidden sm:inline">
            {healthService.formatUptime(stats.uptime)}
          </span>
        )}
      </div>

      {/* Right side - System stats */}
      <div className="flex items-center gap-2 sm:gap-3 md:gap-4 overflow-x-auto w-full sm:w-auto hide-scrollbar mt-1 sm:mt-0">
        {stats.memory_usage !== undefined && (
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <span className="text-slate-600 dark:text-slate-400 hidden md:inline">MEM:</span>
            <span className="font-medium text-slate-900 dark:text-slate-100 text-xs">
              {formatPercentage(stats.memory_usage)}
            </span>
          </div>
        )}

        {stats.cpu_usage !== undefined && (
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <span className="text-slate-600 dark:text-slate-400 hidden md:inline">CPU:</span>
            <span className={`font-medium text-xs ${
              stats.cpu_usage > 80 ? 'text-warning-600 dark:text-warning-400' : 'text-slate-900 dark:text-slate-100'
            }`}>
              {formatPercentage(stats.cpu_usage)}
            </span>
          </div>
        )}

        {stats.disk_usage !== undefined && (
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <span className="text-slate-600 dark:text-slate-400 hidden lg:inline">DSK:</span>
            <span className="font-medium text-slate-900 dark:text-slate-100 text-xs hidden sm:inline">
              {formatPercentage(stats.disk_usage)}
            </span>
          </div>
        )}

        {stats.memory_store_stats && (
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <span className="text-slate-600 dark:text-slate-400 hidden md:inline">STORE:</span>
            <span className="font-medium text-accent-600 dark:text-accent-400 text-xs">
              {formatNumber(stats.memory_store_stats.total_entries)}
            </span>
          </div>
        )}

        {stats.requests_total !== undefined && (
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <span className="text-slate-600 dark:text-slate-400 hidden sm:inline">REQ:</span>
            <span className="font-medium text-primary-600 dark:text-primary-400 text-xs">
              {formatNumber(stats.requests_total)}
            </span>
          </div>
        )}

        {stats.gpu_available && stats.gpu_usage !== undefined && (
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <span className="text-slate-600 dark:text-slate-400 hidden md:inline">GPU:</span>
            <span className="font-medium text-accent-600 dark:text-accent-400 text-xs">
              {formatPercentage(stats.gpu_usage)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
