import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import ForecastsPage from './pages/ForecastsPage';
import LocationsPage from './pages/LocationsPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const [navigationOpen, setNavigationOpen] = useState(false);
  const closeNavigation = () => setNavigationOpen(false);

  return (
    <div className="app-shell">
      <Header onMenuClick={() => setNavigationOpen((open) => !open)} />
      <div className="app-body">
        <Sidebar open={navigationOpen} onNavigate={closeNavigation} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/forecasts" element={<ForecastsPage />} />
            <Route path="/locations" element={<LocationsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
