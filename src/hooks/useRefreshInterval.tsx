import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

export const REFRESH_INTERVAL_OPTIONS = [0, 1, 5, 15, 30] as const;
export type RefreshInterval = (typeof REFRESH_INTERVAL_OPTIONS)[number];

interface RefreshIntervalContextValue {
  intervalMinutes: RefreshInterval;
  setIntervalMinutes: (minutes: RefreshInterval) => void;
}

const STORAGE_KEY = 'weather-forecast-refresh-interval';
const RefreshIntervalContext = createContext<RefreshIntervalContextValue | null>(null);

function readSavedInterval(): RefreshInterval {
  const saved = Number(localStorage.getItem(STORAGE_KEY));
  return REFRESH_INTERVAL_OPTIONS.includes(saved as RefreshInterval)
    ? (saved as RefreshInterval)
    : 0;
}

export function RefreshIntervalProvider({ children }: PropsWithChildren) {
  const [intervalMinutes, setIntervalState] = useState<RefreshInterval>(readSavedInterval);

  const setIntervalMinutes = (minutes: RefreshInterval) => {
    setIntervalState(minutes);
    localStorage.setItem(STORAGE_KEY, String(minutes));
  };

  const value = useMemo(
    () => ({ intervalMinutes, setIntervalMinutes }),
    [intervalMinutes],
  );

  return (
    <RefreshIntervalContext.Provider value={value}>
      {children}
    </RefreshIntervalContext.Provider>
  );
}

export function useRefreshInterval(): RefreshIntervalContextValue {
  const context = useContext(RefreshIntervalContext);
  if (!context) throw new Error('useRefreshInterval must be used within RefreshIntervalProvider.');
  return context;
}

export function useAutoRefresh(refresh: () => Promise<void>): void {
  const { intervalMinutes } = useRefreshInterval();

  useEffect(() => {
    if (intervalMinutes === 0) return undefined;
    const timer = window.setInterval(() => {
      void refresh().catch(() => undefined);
    }, intervalMinutes * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [intervalMinutes, refresh]);
}
