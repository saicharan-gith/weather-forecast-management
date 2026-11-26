import { useCallback, useEffect, useState } from 'react';
import { dataverseService } from '../services/dataverseService';
import type { ForecastRecord } from '../types/weather';
import { useAutoRefresh } from './useRefreshInterval';

export function useForecasts() {
  const [forecasts, setForecasts] = useState<ForecastRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await dataverseService.getForecastRecords();
      setForecasts(result);
      setLastRefresh(new Date());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to load forecast records from Dataverse.',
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

  return { forecasts, loading, error, lastRefresh, refresh };
}
