'use client';

import { TrendingUp, CheckCircle, Clock, AlertTriangle, BarChart2, Zap } from 'lucide-react';
import type { Report } from '@/lib/types';

interface KPICardsProps {
  reports: Report[];
}

interface CardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  accent: string;
  accentSoft: string;
}

function KPICard({ label, value, sub, icon, accent, accentSoft }: CardProps) {
  return (
    <div className="kpi-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div
          style={{
            width: 34, height: 34,
            borderRadius: 9,
            background: accentSoft,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: accent,
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
      </div>
      <div>
        <div style={{
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          color: 'var(--text-primary)',
          lineHeight: 1,
        }}>
          {value}
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 5, fontWeight: 500 }}>
          {label}
        </div>
        {sub && (
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>
        )}
      </div>
    </div>
  );
}

export default function KPICards({ reports }: KPICardsProps) {
  const total = reports.length;
  const completed = reports.filter(r => r.finalStatus === 'Complete').length;
  const delayed = reports.filter(r => r.onTimeDelayed === 'Delayed').length;
  const onTime = reports.filter(r => r.onTimeDelayed === 'On-time').length;
  const pending = reports.filter(r => r.finalStatus !== 'Complete').length;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;

  // Avg reports/day based on current month working days (approx 22)
  const avgPerDay = total ? (total / 22).toFixed(1) : '0.0';

  const cards: CardProps[] = [
    {
      label: 'Total Reports',
      value: total,
      icon: <BarChart2 size={16} strokeWidth={2.5} />,
      accent: 'var(--accent)',
      accentSoft: 'var(--accent-soft)',
    },
    {
      label: 'Avg Reports / Day',
      value: avgPerDay,
      icon: <Zap size={16} strokeWidth={2.5} />,
      accent: 'var(--blue)',
      accentSoft: 'var(--blue-soft)',
    },
    {
      label: 'Completed',
      value: completed,
      sub: `${completionRate}% completion rate`,
      icon: <CheckCircle size={16} strokeWidth={2.5} />,
      accent: 'var(--green)',
      accentSoft: 'var(--green-soft)',
    },
    {
      label: 'Delayed',
      value: delayed,
      sub: delayed > 0 ? `${Math.round((delayed / (onTime + delayed || 1)) * 100)}% of sent reports` : 'None delayed',
      icon: <AlertTriangle size={16} strokeWidth={2.5} />,
      accent: 'var(--red)',
      accentSoft: 'var(--red-soft)',
    },
    {
      label: 'On-time',
      value: onTime,
      icon: <Clock size={16} strokeWidth={2.5} />,
      accent: 'var(--green)',
      accentSoft: 'var(--green-soft)',
    },
    {
      label: 'Pending',
      value: pending,
      icon: <TrendingUp size={16} strokeWidth={2.5} />,
      accent: 'var(--amber)',
      accentSoft: 'var(--amber-soft)',
    },
  ];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
      gap: 12,
    }}>
      {cards.map(c => <KPICard key={c.label} {...c} />)}
    </div>
  );
}
