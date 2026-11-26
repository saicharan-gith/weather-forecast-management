import { useCallback, useEffect, useState } from 'react';
import { dataverseService } from '../services/dataverseService';
import type { Fl_locations } from '../generated/models/Fl_locationsModel';
import type { LocationInput } from '../types/weather';
import { useAutoRefresh } from './useRefreshInterval';

export function useLocations() {
  const [locations, setLocations] = useState<Fl_locations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setLocations(await dataverseService.getLocations());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to load locations from Dataverse.',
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

  const create = async (input: LocationInput) => {
    const created = await dataverseService.createLocation(input);
    setLocations((current) => [...current, created]);
  };

  const update = async (id: string, input: LocationInput) => {
    const updated = await dataverseService.updateLocation(id, input);
    setLocations((current) =>
      current.map((item) => (item.fl_locationid === id ? updated : item)),
    );
  };

  const remove = async (id: string) => {
    await dataverseService.deleteLocation(id);
    setLocations((current) => current.filter((item) => item.fl_locationid !== id));
  };

  return { locations, loading, error, refresh, create, update, remove };
}
