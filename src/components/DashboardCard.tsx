import type { ReactNode } from 'react';

interface DashboardCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  detail?: string;
}

export default function DashboardCard({ label, value, icon, detail }: DashboardCardProps) {
  return (
    <article className="dashboard-card">
      <div className="card-icon" aria-hidden="true">{icon}</div>
      <div className="card-label">{label}</div>
      <div className="card-value">{value}</div>
      {detail && <div className="card-detail">{detail}</div>}
    </article>
  );
}
