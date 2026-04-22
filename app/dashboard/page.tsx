'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/layout/AppShell';
import KPICards from '@/components/dashboard/KPICards';
import Charts from '@/components/dashboard/Charts';
import { getReports } from '@/lib/store';
import type { Report } from '@/lib/types';
import { Plus, RefreshCw } from 'lucide-react';
import { formatMonthYear } from '@/lib/calculations';

export default function DashboardPage() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [filterMonth, setFilterMonth] = useState('all');
  const [months, setMonths] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const all = await getReports();
    const uniqueMonths = Array.from(new Set(all.map(r => r.monthYear).filter(Boolean))).sort().reverse();
    setMonths(uniqueMonths);
    setReports(all);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = filterMonth === 'all'
    ? reports
    : reports.filter(r => r.monthYear === filterMonth);

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <AppShell
      title="Dashboard"
      subtitle={today}
      action={
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select
            className="input"
            style={{ width: 130, fontSize: 12 }}
            value={filterMonth}
            onChange={e => setFilterMonth(e.target.value)}
          >
            <option value="all">Overall</option>
            {months.map(m => <option key={m} value={m}>{formatMonthYear(m)}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => router.push('/reports?action=add')}>
            <Plus size={14} strokeWidth={3} />
            Add Report
          </button>
        </div>
      }
    >
      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300, color: 'var(--text-muted)', gap: 10 }}>
          <RefreshCw size={16} style={{ animation: 'spin 0.8s linear infinite' }} />
          Loading…
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <KPICards reports={filtered} />
          {filtered.length > 0 ? (
            <Charts reports={filtered} />
          ) : (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              height: 260, gap: 12, color: 'var(--text-muted)',
              background: 'var(--bg-surface)', borderRadius: 14,
              border: '1px dashed var(--border)',
            }}>
              <div style={{ fontSize: 36 }}>📊</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>No reports yet</div>
              <div style={{ fontSize: 12 }}>Add your first report to see live charts here</div>
              <button className="btn btn-primary" onClick={() => router.push('/reports?action=add')}>
                <Plus size={13} /> Add Report
              </button>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
