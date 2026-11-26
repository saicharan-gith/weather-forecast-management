import { NavLink } from 'react-router-dom';
import {
  Home24Regular,
  Cloud24Regular,
  Location24Regular,
  Settings24Regular,
} from '@fluentui/react-icons';

const links = [
  { to: '/', label: 'Dashboard', icon: <Home24Regular /> },
  { to: '/forecasts', label: 'Forecast Management', icon: <Cloud24Regular /> },
  { to: '/locations', label: 'Locations', icon: <Location24Regular /> },
  { to: '/settings', label: 'Settings', icon: <Settings24Regular /> },
];

interface SidebarProps {
  open: boolean;
  onNavigate: () => void;
}

export default function Sidebar({ open, onNavigate }: SidebarProps) {
  return (
    <>
      {open && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={onNavigate} />}
      <aside className={`sidebar${open ? ' sidebar-open' : ''}`} aria-label="Main navigation">
        <div className="nav-section-label">WORKSPACE</div>
        <nav>
          {links.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}
              onClick={onNavigate}
            >
              <span className="nav-icon">{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-footer-icon"><Cloud24Regular /></div>
          <div><strong>Weather workspace</strong><span>Forecast console</span></div>
        </div>
      </aside>
    </>
  );
}
