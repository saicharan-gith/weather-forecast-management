import { useCallback, useEffect, useState } from 'react';
import { dataverseService } from '../services/dataverseService';
import type { ForecastRecord, ForecastSummary } from '../types/weather';
import { useAutoRefresh } from './useRefreshInterval';

interface DashboardData {
  summary: ForecastSummary;
  recentRecords: ForecastRecord[];
}

export function useDashboardData() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await dataverseService.getDashboardData());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to load the dashboard from Dataverse.',
      );
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh().catch(() => undefined);
  }, [refresh]);

  useAutoRefresh(refresh);

  return { ...data, loading, error, refresh };
}
