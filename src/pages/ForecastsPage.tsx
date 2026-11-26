import { useMemo, useState } from 'react';
import { Input, Select } from '@fluentui/react-components';
import type { ForecastRecord } from '../types/weather';
import DataTable from '../components/DataTable';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import PageHeader from '../components/PageHeader';
import { useForecasts } from '../hooks/useForecasts';
import { formatDate } from '../utils/format';

const columns = [
  { key: 'name', label: 'Forecast name', render: (item: ForecastRecord) => item.name },
  { key: 'location', label: 'Location', render: (item: ForecastRecord) => item.location },
  { key: 'weatherVariable', label: 'Weather variable', render: (item: ForecastRecord) => item.weatherVariable },
  { key: 'forecastDate', label: 'Forecast date', render: (item: ForecastRecord) => formatDate(item.forecastDate) },
  { key: 'value', label: 'Forecast value', render: (item: ForecastRecord) => `${item.value} ${item.unit}` },
  { key: 'status', label: 'Status', render: (item: ForecastRecord) => (
    <span className="status-pill">{item.status}</span>
  ) },
];

export default function ForecastsPage() {
  const { forecasts, loading, error, refresh } = useForecasts();
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const locations = useMemo(
    () => [...new Set(forecasts.map((item) => item.location))].sort(),
    [forecasts],
  );
  const statuses = useMemo(
    () => [...new Set(forecasts.map((item) => item.status))].sort(),
    [forecasts],
  );
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return forecasts.filter((item) => {
      const matchesSearch = !query || [
        item.name,
        item.location,
        item.weatherVariable,
        item.status,
      ].some((value) => value.toLowerCase().includes(query));
      return matchesSearch
        && (!locationFilter || item.location === locationFilter)
        && (!statusFilter || item.status === statusFilter);
    });
  }, [forecasts, locationFilter, search, statusFilter]);

  return (
    <>
      <PageHeader
        title="Forecast Management"
        description="Review, filter, and sort forecast records stored in Dataverse."
      />
      {error && <ErrorMessage message={error} onRetry={refresh} />}
      <section className="panel">
        <div className="toolbar">
          <Input
            className="search-input"
            placeholder="Search forecasts"
            value={search}
            onChange={(_, data) => setSearch(data.value)}
            aria-label="Search forecasts"
          />
          <Select
            className="filter-select"
            value={locationFilter}
            onChange={(_, data) => setLocationFilter(data.value)}
            aria-label="Filter by location"
          >
            <option value="">All locations</option>
            {locations.map((location) => <option key={location} value={location}>{location}</option>)}
          </Select>
          <Select
            className="filter-select"
            value={statusFilter}
            onChange={(_, data) => setStatusFilter(data.value)}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </Select>
          <span className="result-count">{filtered.length} records</span>
        </div>
        {loading ? <LoadingSpinner label="Loading forecast records" /> : (
          <DataTable
            items={filtered}
            columns={columns}
            getRowId={(item) => item.id}
            label="Forecast records"
          />
        )}
      </section>
    </>
  );
}
