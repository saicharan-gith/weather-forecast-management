import {
  ArrowSync24Regular,
  Cloud24Regular,
  Location24Regular,
  History24Regular,
  WeatherSunny24Regular,
} from '@fluentui/react-icons';
import { Button } from '@fluentui/react-components';
import { Link } from 'react-router-dom';
import DashboardCard from '../components/DashboardCard';
import DataTable from '../components/DataTable';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import PageHeader from '../components/PageHeader';
import { useDashboardData } from '../hooks/useDashboardData';
import { formatDate } from '../utils/format';
import type { ForecastRecord } from '../types/weather';

const columns = [
  { key: 'name', label: 'Forecast name', render: (item: ForecastRecord) => item.name },
  { key: 'location', label: 'Location', render: (item: ForecastRecord) => item.location },
  { key: 'weatherVariable', label: 'Weather variable', render: (item: ForecastRecord) => item.weatherVariable },
  { key: 'forecastDate', label: 'Forecast date', render: (item: ForecastRecord) => formatDate(item.forecastDate) },
  { key: 'value', label: 'Forecast value', render: (item: ForecastRecord) => `${item.value} ${item.unit}` },
  { key: 'status', label: 'Status', render: (item: ForecastRecord) => item.status },
];

export default function DashboardPage() {
  const { summary, recentRecords, loading, error, refresh } = useDashboardData();

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="A clear view of your forecast operations."
        action={
          <Button
            appearance="secondary"
            icon={<ArrowSync24Regular />}
            onClick={() => void refresh().catch(() => undefined)}
          >
            Refresh
          </Button>
        }
      />
      {error && <ErrorMessage message={error} onRetry={refresh} />}
      {loading && !summary ? <LoadingSpinner label="Loading dashboard" /> : summary && (
        <>
          <section className="stats-grid" aria-label="Forecast summary">
            <DashboardCard label="Total Forecast Records" value={summary.totalForecastRecords} detail="Dataverse records" icon={<Cloud24Regular />} />
            <DashboardCard label="Total Locations" value={summary.totalLocations} detail="Configured locations" icon={<Location24Regular />} />
            <DashboardCard label="Total Weather Variables" value={summary.totalWeatherVariables} detail="Available variables" icon={<WeatherSunny24Regular />} />
            <DashboardCard label="Total Forecast Runs" value={summary.totalForecastRuns} detail="Recorded forecast runs" icon={<History24Regular />} />
          </section>
          <section className="panel">
            <div className="panel-heading">
              <div><h2>Recent forecasts</h2><p>The latest forecast records across your locations.</p></div>
              <Link className="text-link" to="/forecasts">View all forecasts <span aria-hidden="true">→</span></Link>
            </div>
            <DataTable
              items={recentRecords ?? []}
              columns={columns}
              getRowId={(item) => item.id}
              label="Recent forecast records"
            />
          </section>
        </>
      )}
    </>
  );
}
