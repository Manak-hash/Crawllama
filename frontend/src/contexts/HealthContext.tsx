import { createContext, useContext, useEffect, useState, useRef } from 'react';
import type { ReactNode } from 'react';
import { healthService } from '@/services/healthService';
import type { StatsResponse, HealthResponse } from '@/types/api';

interface HealthContextType {
  health: HealthResponse | null;
  stats: StatsResponse | null;
  isOnline: boolean;
  isPolling: boolean;
  togglePolling: () => void;
  refresh: () => Promise<void>;
  error: string | null;
}

const HealthContext = createContext<HealthContextType | undefined>(undefined);

export function HealthProvider({ children, interval = 5000 }: { children: ReactNode; interval?: number }) {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [isPolling, setIsPolling] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchHealthData = async () => {
    try {
      const [healthData, statsData] = await Promise.all([
        healthService.getHealth(),
        healthService.getStats(),
      ]);

      setHealth(healthData);
      setStats(statsData);
      setIsOnline(healthData.status === 'healthy');
      setError(null);
    } catch (err: any) {
      const errorMessage = err.detail || err.message || 'Failed to fetch health data';
      // Only set error if it's not a 401 (handled by AuthContext)
      if (err.status !== 401) {
        setError(errorMessage);
      }
      setIsOnline(false);
      // Set health data even if stats failed
      if (!health) {
        setHealth({
          status: 'unhealthy',
          version: 'unknown',
          uptime: 0,
          timestamp: new Date().toISOString()
        });
      }
    }
  };

  const refresh = async () => {
    await fetchHealthData();
  };

  const togglePolling = () => {
    setIsPolling((prev) => !prev);
  };

  useEffect(() => {
    if (isPolling) {
      // Initial fetch
      fetchHealthData();

      // Set up interval
      intervalRef.current = setInterval(fetchHealthData, interval);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  }, [isPolling, interval]);

  return (
    <HealthContext.Provider
      value={{ health, stats, isOnline, isPolling, togglePolling, refresh, error }}
    >
      {children}
    </HealthContext.Provider>
  );
}

export function useHealth() {
  const context = useContext(HealthContext);
  if (context === undefined) {
    throw new Error('useHealth must be used within a HealthProvider');
  }
  return context;
}
