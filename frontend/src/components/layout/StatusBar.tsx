import { useHealth } from '@/contexts/HealthContext';
import { formatNumber, formatPercentage } from '@/utils/format';
import { healthService } from '@/services/healthService';

export function StatusBar() {
  const { stats, isOnline } = useHealth();

  if (!stats) {
    return null;
  }

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 text-sm">
      {/* Left side - Connection status */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              isOnline ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
          <span className="text-gray-600 dark:text-gray-400">
            {isOnline ? 'Connected' : 'Disconnected'}
          </span>
        </div>

        {stats.uptime && (
          <span className="text-gray-600 dark:text-gray-400">
            Uptime: {healthService.formatUptime(stats.uptime)}
          </span>
        )}
      </div>

      {/* Right side - System stats */}
      <div className="flex items-center gap-4">
        {stats.memory_usage !== undefined && (
          <div className="flex items-center gap-2">
            <span className="text-gray-600 dark:text-gray-400">Memory:</span>
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {formatPercentage(stats.memory_usage)}
            </span>
          </div>
        )}

        {stats.cpu_usage !== undefined && (
          <div className="flex items-center gap-2">
            <span className="text-gray-600 dark:text-gray-400">CPU:</span>
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {formatPercentage(stats.cpu_usage)}
            </span>
          </div>
        )}

        {stats.memory_store_stats && (
          <div className="flex items-center gap-2">
            <span className="text-gray-600 dark:text-gray-400">Memory Store:</span>
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {formatNumber(stats.memory_store_stats.total_entries)} entries
            </span>
          </div>
        )}

        {stats.requests_total !== undefined && (
          <div className="flex items-center gap-2">
            <span className="text-gray-600 dark:text-gray-400">Requests:</span>
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {formatNumber(stats.requests_total)}
            </span>
          </div>
        )}

        {stats.gpu_available && stats.gpu_usage !== undefined && (
          <div className="flex items-center gap-2">
            <span className="text-gray-600 dark:text-gray-400">GPU:</span>
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {formatPercentage(stats.gpu_usage)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
