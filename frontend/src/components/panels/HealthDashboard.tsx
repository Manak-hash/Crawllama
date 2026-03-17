import { useEffect, useState } from 'react';
import { Activity, Cpu, HardDrive, Network, Zap, RefreshCw } from 'lucide-react';
import { useHealth } from '@/contexts/HealthContext';
import { formatPercentage, formatBytes } from '@/utils/format';

interface MetricHistory {
  timestamp: number;
  value: number;
}

export function HealthDashboard() {
  const { health, stats, isOnline, isPolling, togglePolling, refresh, error } = useHealth();
  const [histories, setHistories] = useState<Record<string, MetricHistory[]>>({
    cpu: [],
    memory: [],
    disk: [],
  });

  useEffect(() => {
    if (stats) {
      const now = Date.now();

      setHistories((prev) => {
        const newHistories = { ...prev };

        // Add new data points
        if (stats.cpu_usage !== undefined) {
          newHistories.cpu = [...prev.cpu.slice(-59), { timestamp: now, value: stats.cpu_usage }];
        }
        if (stats.memory_usage !== undefined) {
          newHistories.memory = [...prev.memory.slice(-59), { timestamp: now, value: stats.memory_usage }];
        }
        if (stats.disk_usage !== undefined) {
          newHistories.disk = [...prev.disk.slice(-59), { timestamp: now, value: stats.disk_usage }];
        }

        return newHistories;
      });
    }
  }, [stats]);

  const MetricCard = ({
    icon: Icon,
    label,
    value,
    format,
    history,
    color,
  }: {
    icon: any;
    label: string;
    value: number | undefined;
    format: (v: number) => string;
    history?: MetricHistory[];
    color?: string;
  }) => {
    const getColor = (value: number) => {
      if (value >= 90) return 'text-danger-600 dark:text-danger-400';
      if (value >= 70) return 'text-warning-600 dark:text-warning-400';
      return 'text-success-600 dark:text-success-400';
    };

    return (
      <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Icon className={`w-5 h-5 ${color || 'text-slate-600 dark:text-slate-400'}`} />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {label}
            </span>
          </div>
          {value !== undefined && (
            <span className={`text-lg font-semibold ${getColor(value)}`}>
              {format(value)}
            </span>
          )}
        </div>

        {/* Sparkline */}
        {history && history.length > 0 && (
          <div className="flex items-end gap-0.5 h-8 mt-2">
            {history.map((point, index) => (
              <div
                key={index}
                className="flex-1 bg-primary-500 dark:bg-primary-600 rounded-sm transition-all"
                style={{
                  height: `${point.value}%`,
                  opacity: 0.3 + (index / history.length) * 0.7,
                }}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  if (!isOnline && !health) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400">
        <div className="text-center">
          <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>Offline</p>
        </div>
      </div>
    );
  }

  // Show loading state if stats haven't loaded yet
  if (!stats) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 mx-auto mb-2 animate-spin" />
          <p>Loading health data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          System Health
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={refresh}
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
            aria-label="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={togglePolling}
            className={`
              px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
              ${
                isPolling
                  ? 'bg-success-100 dark:bg-success-900/20 text-success-700 dark:text-success-400'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }
            `}
          >
            {isPolling ? 'Live' : 'Paused'}
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-4 p-3 bg-danger-100 dark:bg-danger-900/30 border border-danger-400 dark:border-danger-500/50 text-slate-900 dark:text-danger-200 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Version info */}
      {health && (
        <div className="mb-4 p-3 bg-primary-50 dark:bg-primary-900/30 border border-primary-200 dark:border-primary-800 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Version</p>
              <p className="text-lg font-semibold text-primary-700 dark:text-primary-300">
                {health.version}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-600 dark:text-slate-400">Status</p>
              <p
                className={`
                  text-lg font-semibold
                  ${health.status === 'healthy' ? 'text-success-600 dark:text-success-400' : 'text-danger-600 dark:text-danger-400'}
                `}
              >
                {health.status}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Metrics grid */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <MetricCard
            icon={Cpu}
            label="CPU Usage"
            value={stats.cpu_usage}
            format={formatPercentage}
            history={histories.cpu}
            color="text-accent-600 dark:text-accent-400"
          />
          <MetricCard
            icon={Activity}
            label="Memory Usage"
            value={stats.memory_usage}
            format={formatPercentage}
            history={histories.memory}
            color="text-primary-600 dark:text-primary-400"
          />
          <MetricCard
            icon={HardDrive}
            label="Disk Usage"
            value={stats.disk_usage}
            format={formatPercentage}
            history={histories.disk}
            color="text-warning-600 dark:text-warning-400"
          />
          <MetricCard
            icon={Network}
            label="Network I/O"
            value={stats.network_io?.bytes_recv}
            format={formatBytes}
            color="text-success-600 dark:text-success-400"
          />
        </div>
      )}

      {/* GPU info */}
      {stats?.gpu_available && stats.gpu_usage !== undefined && (
        <MetricCard
          icon={Zap}
          label="GPU Usage"
          value={stats.gpu_usage}
          format={formatPercentage}
          color="text-warning-600 dark:text-warning-400"
        />
      )}

      {/* Request stats */}
      {stats && (
        <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
            Request Statistics
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Requests</p>
              <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {stats.requests_total?.toLocaleString() || '0'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Failed Requests</p>
              <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {stats.requests_failed?.toLocaleString() || '0'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Avg Response Time</p>
              <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {stats.avg_response_time?.toFixed(2) || '0.00'}ms
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Memory Store Entries</p>
              <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {stats.memory_store_stats?.total_entries.toLocaleString() || 0}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Uptime */}
      {stats && stats.uptime && (
        <div className="mt-4 text-center text-sm text-slate-600 dark:text-slate-400">
          Uptime: {Math.floor(stats.uptime / 3600)}h {Math.floor((stats.uptime % 3600) / 60)}m
        </div>
      )}
    </div>
  );
}
